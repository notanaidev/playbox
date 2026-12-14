(() => {
  const GAME_NAMES = {
    chess:"Chess", checkers:"Checkers", connect4:"Connect Four", ttt:"Tic-tac-toe",
    solitaire:"Solitaire", battleship:"Battleship", word:"Daily Word", sudoku:"Sudoku",
    memory:"Memory", wordsearch:"Word Search", crossword:"Crossword"
  };
  const GAME_IDS = Object.keys(GAME_NAMES);
  let user = null;
  let googleConfigured = false;
  let personalScores = {};

  const $ = (selector) => document.querySelector(selector);
  const request = async (url, options = {}) => {
    const response = await fetch(url, {
      credentials: "same-origin",
      ...options,
      headers: { ...(options.body ? { "Content-Type": "application/json" } : {}), ...(options.headers || {}) },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Request failed.");
    return data;
  };
  const safeText = (value) => String(value ?? "").slice(0, 80);

  function makeDialog(id, title) {
    const dialog = document.createElement("dialog");
    dialog.id = id;
    dialog.className = "pb-dialog";
    dialog.innerHTML = `<div class="pb-dialog-head"><h2></h2><button class="icb" type="button" data-close aria-label="Close">×</button></div><div class="pb-dialog-body"></div>`;
    dialog.querySelector("h2").textContent = title;
    dialog.querySelector("[data-close]").addEventListener("click", () => dialog.close());
    dialog.addEventListener("click", (event) => { if (event.target === dialog) dialog.close(); });
    document.body.append(dialog);
    return dialog;
  }

  const accountDialog = makeDialog("pbAccountDialog", "Your Playbox account");
  const accountBody = accountDialog.querySelector(".pb-dialog-body");
  const leaderboardDialog = makeDialog("pbLeaderboardDialog", "Leaderboard");
  const leaderboardBody = leaderboardDialog.querySelector(".pb-dialog-body");

  function renderAccount() {
    const button = $("#accountBtn");
    if (user) {
      button.textContent = safeText(user.name || "Account");
      accountBody.innerHTML = "";
      const heading = document.createElement("p");
      heading.className = "pb-account-name";
      heading.textContent = safeText(user.name || "Player");
      const note = document.createElement("p");
      note.className = "pb-muted";
      note.textContent = "Signed in with Google. Your email is not shown on public leaderboards.";
      const signOut = document.createElement("button");
      signOut.className = "btn";
      signOut.textContent = "Sign out";
      signOut.addEventListener("click", async () => {
        signOut.disabled = true;
        try { await request("/api/auth/sign-out", { method: "POST", body: "{}" }); user = null; personalScores = {}; renderAccount(); accountDialog.close(); }
        catch (error) { alert(error.message); signOut.disabled = false; }
      });
      accountBody.append(heading, note, signOut);
    } else {
      button.textContent = "Sign in";
      accountBody.innerHTML = "";
      const note = document.createElement("p");
      note.className = "pb-muted";
      note.textContent = googleConfigured
        ? "Sign in with Google to save your best scores across devices."
        : "Google sign-in will be available once the Google OAuth credentials are added in Cloudflare.";
      const signIn = document.createElement("button");
      signIn.className = "play";
      signIn.textContent = "Continue with Google";
      signIn.disabled = !googleConfigured;
      signIn.addEventListener("click", async () => {
        signIn.disabled = true;
        try {
          const result = await request("/api/auth/sign-in/social", {
            method: "POST",
            body: JSON.stringify({ provider: "google", callbackURL: location.origin + "/" }),
          });
          if (result.url) location.assign(result.url);
          else throw new Error("Google sign-in could not be started.");
        } catch (error) { alert(error.message); signIn.disabled = false; }
      });
      accountBody.append(note, signIn);
    }
  }

  async function refreshSession() {
    try {
      const [status, session] = await Promise.all([
        request("/api/status"),
        request("/api/auth/get-session"),
      ]);
      googleConfigured = Boolean(status.googleConfigured);
      user = session?.user || null;
      if (user) await syncScores();
    } catch {
      user = null;
    }
    renderAccount();
  }

  async function syncScores() {
    try {
      const data = await request("/api/scores");
      personalScores = Object.fromEntries((data.scores || []).map((row) => [row.game_id, Number(row.score) || 0]));
      // Bring this browser's older local bests into the signed-in account once.
      for (const game of GAME_IDS) {
        let local = 0;
        try { local = Number(JSON.parse(localStorage.getItem("pb-" + game) || "0")) || 0; } catch {}
        if (local > (personalScores[game] || 0)) {
          const saved = await request("/api/scores", { method: "POST", body: JSON.stringify({ game, score: local }) });
          personalScores[game] = Number(saved.score) || local;
        }
        const remote = personalScores[game] || 0;
        if (remote) {
          try {
            const old = Number(JSON.parse(localStorage.getItem("pb-" + game) || "0")) || 0;
            if (remote > old) localStorage.setItem("pb-" + game, JSON.stringify(remote));
          } catch {}
        }
      }
    } catch {}
  }

  async function submitScore(game, score) {
    if (!user || !GAME_NAMES[game] || !Number.isSafeInteger(score) || score <= 0) return;
    try {
      const saved = await request("/api/scores", { method: "POST", body: JSON.stringify({ game, score }) });
      personalScores[game] = Math.max(personalScores[game] || 0, Number(saved.score) || 0);
      const local = Number(JSON.parse(localStorage.getItem("pb-" + game) || "0")) || 0;
      if (personalScores[game] > local) localStorage.setItem("pb-" + game, JSON.stringify(personalScores[game]));
    } catch {}
  }

  async function showLeaderboard(game = "chess") {
    leaderboardBody.innerHTML = "";
    const controls = document.createElement("div");
    controls.className = "pb-leaderboard-controls";
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Choose a game");
    for (const id of GAME_IDS) {
      const option = document.createElement("option");
      option.value = id;
      option.textContent = GAME_NAMES[id];
      option.selected = id === game;
      select.append(option);
    }
    const status = document.createElement("p");
    status.className = "pb-muted";
    status.textContent = "Loading scores…";
    const list = document.createElement("ol");
    list.className = "pb-leaderboard-list";
    controls.append(select);
    leaderboardBody.append(controls, status, list);

    async function load() {
      status.textContent = "Loading scores…";
      list.replaceChildren();
      try {
        const data = await request("/api/leaderboard?game=" + encodeURIComponent(select.value));
        if (!data.entries.length) {
          status.textContent = "No scores yet. Sign in and finish a game to appear here.";
          return;
        }
        status.textContent = "Top 50 · " + GAME_NAMES[select.value];
        data.entries.forEach((entry, index) => {
          const item = document.createElement("li");
          const rank = document.createElement("span");
          rank.className = "pb-rank";
          rank.textContent = String(index + 1);
          const name = document.createElement("span");
          name.className = "pb-player";
          name.textContent = safeText(entry.displayName || "Player");
          const score = document.createElement("strong");
          score.textContent = Number(entry.score).toLocaleString();
          item.append(rank, name, score);
          list.append(item);
        });
      } catch (error) {
        status.textContent = error.message || "Could not load the leaderboard.";
      }
    }
    select.addEventListener("change", load);
    await load();
  }

  function mount() {
    const tools = $(".tr");
    if (!tools || $("#accountBtn")) return;
    const leaderboard = document.createElement("button");
    leaderboard.id = "leaderboardBtn";
    leaderboard.className = "icb";
    leaderboard.type = "button";
    leaderboard.title = "Leaderboard";
    leaderboard.setAttribute("aria-label", "Leaderboard");
    leaderboard.innerHTML = '<svg class="ico" width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2h8v3a4 4 0 0 1-8 0V2Z"/><path d="M4 4H2v1a3 3 0 0 0 3 3M12 4h2v1a3 3 0 0 1-3 3M8 9v3m-3 2h6M6 12h4"/></svg>';
    leaderboard.addEventListener("click", async () => {
      leaderboardDialog.showModal();
      await showLeaderboard();
    });
    const account = document.createElement("button");
    account.id = "accountBtn";
    account.className = "btn";
    account.type = "button";
    account.textContent = "Sign in";
    account.addEventListener("click", () => { renderAccount(); accountDialog.showModal(); });
    const mute = $("#mute");
    tools.insertBefore(leaderboard, mute);
    tools.insertBefore(account, mute);
    renderAccount();
  }

  window.PlayboxAccount = { submitScore };
  mount();
  refreshSession();
})();
