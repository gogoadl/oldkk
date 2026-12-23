// src/main.ts를 번들해서 index.html 템플릿의 /*BUNDLE*/ 자리에 넣고 dist/index.html 한 파일로 만든다
// --artifact: Claude 아티팩트용. 공유 링크가 아티팩트 주소를 가리킨다
import { build } from "esbuild";
import { cp, mkdir, readFile, writeFile } from "node:fs/promises";

const { outputFiles } = await build({
  entryPoints: ["src/main.ts"],
  bundle: true,
  format: "iife",
  target: "es2022",
  charset: "utf8",
  define: { ARTIFACT: String(process.argv.includes("--artifact")) },
  write: false,
});
const js = outputFiles[0].text.trimEnd();
// 링크 미리보기(OG) 태그에 들어갈 배포 주소. 끝에 / 포함
const site = process.env.SITE_URL || "https://gogoadl.github.io/oldkk/";
const html = (await readFile("index.html", "utf8")).replace("/*BUNDLE*/", () => js).replaceAll("%SITE%", site);
await mkdir("dist", { recursive: true });
await writeFile("dist/index.html", html);
// og.png 같은 정적 파일
await cp("public", "dist", { recursive: true });
console.log(`dist/index.html (${(html.length / 1024).toFixed(1)} KB)`);
