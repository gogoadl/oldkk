// 링크 미리보기 이미지(public/og.png)용 페이지. npm run og로 띄워 1200x630으로 캡처한다
import { drawCard } from "../src/card";
import { loadDrawnFonts } from "../src/pen";

const c = document.getElementById("card") as HTMLCanvasElement;
c.width = 1080;
c.height = 1920;
const v = { type: 4, correct: 8, total: 10, friend: null, sample: true };
drawCard(c, v);
await document.fonts.ready;
await loadDrawnFonts();
drawCard(c, v);
document.body.dataset.ready = "1";
