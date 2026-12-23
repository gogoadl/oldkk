// src/main.ts를 번들해서 index.html 템플릿의 /*BUNDLE*/ 자리에 넣고 dist/index.html 한 파일로 만든다
import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const { outputFiles } = await build({
  entryPoints: ["src/main.ts"],
  bundle: true,
  format: "iife",
  target: "es2022",
  charset: "utf8",
  write: false,
});
const js = outputFiles[0].text.trimEnd();
const html = (await readFile("index.html", "utf8")).replace("/*BUNDLE*/", () => js);
await mkdir("dist", { recursive: true });
await writeFile("dist/index.html", html);
console.log(`dist/index.html (${(html.length / 1024).toFixed(1)} KB)`);
