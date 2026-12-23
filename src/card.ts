import { VERDICTS, type Verdict } from "./copy";
import { BLUE, DISPLAY, H, INK, LCD, MUTE, PALE, PINK, W, WHITE, createPen, type Pen } from "./pen";

export interface CardView {
  index: number;
  verdict: Verdict;
  correct: number;
  total: number;
  friend: number | null;
  sample: boolean;
}

const round = ({ x }: Pen, X: number, Y: number, w: number, h: number, r: number, color: string) => {
  x.fillStyle = color;
  x.beginPath();
  x.roundRect(X, Y, w, h, r);
  x.fill();
};

const year = (p: Pen, y: number, X: number, Y: number, size: number, color: string, max: number) =>
  p.text(y, X, Y, size, { font: DISPLAY, color, align: "center", max });

// 1999: CRT 모니터
function monitor(p: Pen, y: number) {
  round(p, 170, 330, 740, 590, 50, "#e4dccb");
  round(p, 220, 380, 640, 450, 34, INK);
  year(p, y, 540, 680, 250, LCD, 560);
  p.text("접속 중...", 260, 790, 40, { color: LCD });
  p.dot(840, 876, 14, "#63d13e");
  round(p, 440, 920, 200, 60, 0, "#cfc6b2");
  round(p, 320, 975, 440, 44, 16, "#e4dccb");
}

// 2004~2008: 폴더폰
function folder(p: Pen, y: number) {
  p.rect(808, 250, 20, 110, INK);
  p.dot(818, 250, 20, INK);
  round(p, 250, 330, 580, 400, 60, INK);
  round(p, 300, 380, 480, 290, 20, LCD);
  year(p, y, 540, 590, 200, INK, 430);
  p.rect(300, 700, 480, 44, "#3a3140");
  round(p, 250, 730, 580, 330, 60, INK);
  round(p, 460, 760, 160, 70, 35, PINK);
  for (let i = 0; i < 9; i++) {
    round(p, 310 + i % 3 * 160, 852 + Math.floor(i / 3) * 62, 140, 48, 20, "#4a4050");
    p.text(i + 1, 380 + i % 3 * 160, 888 + Math.floor(i / 3) * 62, 34, { color: WHITE, align: "center" });
  }
}

// 2012~2015: 홈 버튼 스마트폰
function homeButton(p: Pen, y: number) {
  round(p, 310, 270, 460, 790, 70, INK);
  round(p, 335, 370, 410, 560, 6, BLUE);
  round(p, 480, 312, 120, 14, 7, "#4a4050");
  year(p, y, 540, 680, 180, WHITE, 370);
  p.text("밀어서 잠금해제", 540, 880, 36, { color: WHITE, align: "center" });
  p.dot(540, 994, 42, "#4a4050");
  p.dot(540, 994, 33, INK);
}

// 2018~: 전면 화면 스마트폰. fresh면 최신
function fullScreen(p: Pen, y: number, fresh: boolean) {
  round(p, 310, 260, 460, 810, 76, INK);
  round(p, 330, 280, 420, 770, 58, fresh ? LCD : PINK);
  round(p, 470, 302, 140, 36, 18, INK);
  year(p, y, 540, 690, 190, fresh ? INK : WHITE, 380);
  p.text(fresh ? "업데이트 완료" : "업데이트가 필요합니다", 540, 940, 34, { color: fresh ? INK : WHITE, align: "center" });
}

function device(p: Pen, index: number, y: number) {
  if (index === 0) monitor(p, y);
  else if (index <= 2) folder(p, y);
  else if (index <= 4) homeButton(p, y);
  else fullScreen(p, y, index >= 7);
}

// 카드를 그리고, 화면 낭독용 설명을 돌려준다
export function drawCard(c: HTMLCanvasElement, v: CardView): string {
  const p = createPen(c), { verdict: t } = v;
  p.rect(0, 0, W, H, WHITE);
  p.rect(0, 0, W, 1130, PALE);
  p.text("늙크크 판독기", 80, 150, 72, { font: DISPLAY });
  p.text(v.sample ? "예시" : `${v.correct} / ${v.total}개 맞힘`, W - 80, 146, 42, { align: "right", color: MUTE });
  device(p, v.index, t.year);
  p.text(t.grade, W / 2, 1310, 160, { font: DISPLAY, color: PINK, align: "center", max: 920 });
  p.text(t.line, W / 2, 1420, 62, { weight: 700, align: "center", max: 920 });
  p.text(t.sub, W / 2, 1500, 48, { color: MUTE, align: "center", max: 920 });
  p.rect(80, 1570, 920, 170, INK);
  const f = v.friend === null ? null : VERDICTS[v.friend].year, gap = f === null ? 0 : Math.abs(f - t.year);
  const versus = f === null
    ? v.index === VERDICTS.length - 1 ? `유행어가 ${t.year}년. 최신 버전임` : `유행어가 ${t.year}년에 멈춤`
    : gap === 0 ? `친구도 ${f}년. 끼리끼리임`
    : t.year > f ? `친구는 ${f}년. 내가 ${gap}년 더 젊음`
    : `친구는 ${f}년. 내가 ${gap}년 더 늙음`;
  p.text(versus, W / 2, 1676, 62, { weight: 700, color: LCD, align: "center", max: 860 });
  p.text("너는 몇 년도에 멈췄냐", W / 2, 1830, 42, { color: MUTE, align: "center" });
  return `${t.grade}. 유행어 ${t.year}년. ${t.line}. ${f === null ? "" : versus}`;
}
