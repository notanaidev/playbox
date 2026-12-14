import { cpSync, copyFileSync, existsSync, mkdirSync, rmSync } from "node:fs";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });
copyFileSync("index.html", "dist/index.html");
cpSync("js", "dist/js", { recursive: true });
if (existsSync("version.txt")) copyFileSync("version.txt", "dist/version.txt");
