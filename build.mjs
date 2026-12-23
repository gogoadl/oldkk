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

// 검색엔진용: 신조어 사전 HTML과 구조화 데이터(JSON-LD)를 문제 데이터에서 만든다
const copy = await build({ entryPoints: ["src/copy.ts"], bundle: true, format: "esm", write: false });
const { WORDS } = await import(`data:text/javascript;base64,${Buffer.from(copy.outputFiles[0].text).toString("base64")}`);
const esc = (t) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const dict = WORDS.map((w) => `<div><dt>${esc(w.word)}</dt><dd>${esc(w.answer)}</dd></div>`).join("");
// 두 배포(Cloudflare, GitHub Pages)가 같은 내용이라 대표 주소 하나를 정한다
const canon = "https://oldkk.hyeonwoop-dev.workers.dev/";
const jsonld = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: "늙크크 판독기",
      alternateName: "신조어 테스트",
      url: canon,
      description: "요즘 10대가 쓰는 신조어 10문제로 화석부터 찐 10대까지 판독하는 무료 신조어 퀴즈",
      applicationCategory: "GameApplication",
      operatingSystem: "Web",
      inLanguage: "ko",
      isAccessibleForFree: true,
      image: `${canon}og.png`,
      offers: { "@type": "Offer", price: "0", priceCurrency: "KRW" },
    },
    {
      "@type": "DefinedTermSet",
      name: "2026 신조어 사전",
      inLanguage: "ko",
      hasDefinedTerm: WORDS.map((w) => ({ "@type": "DefinedTerm", name: w.word, description: w.answer })),
    },
  ],
}).replace(/</g, "\\u003c");
// 링크 미리보기(OG) 태그에 들어갈 배포 주소. 끝에 / 포함
const site = process.env.SITE_URL || "https://gogoadl.github.io/oldkk/";
const html = (await readFile("index.html", "utf8")).replace("/*BUNDLE*/", () => js).replaceAll("%SITE%", site)
  .replaceAll("%CANON%", canon)
  .replace("%DICT%", () => dict)
  .replace("%COUNT%", String(WORDS.length))
  .replace("%JSONLD%", () => jsonld);
await mkdir("dist", { recursive: true });
await writeFile("dist/index.html", html);
// og.png 같은 정적 파일
await cp("public", "dist", { recursive: true });
await writeFile("dist/robots.txt", `User-agent: *\nAllow: /\n\nSitemap: ${canon}sitemap.xml\n`);
await writeFile("dist/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${canon}</loc><lastmod>${new Date().toISOString().slice(0, 10)}</lastmod></url>\n</urlset>\n`);
console.log(`dist/index.html (${(html.length / 1024).toFixed(1)} KB)`);
