import { TYPES } from "./copy";
import { DISPLAY, H, INK, LCD, MUTE, PALE, PINK, SANS, W, WHITE, createPen, type Pen } from "./pen";

export interface CardView {
  type: number; // TYPES의 번호
  correct: number;
  total: number;
  friend: number | null; // 친구가 맞힌 개수
  sample: boolean;
}

const round = ({ x }: Pen, X: number, Y: number, w: number, h: number, r: number, color: string) => {
  x.fillStyle = color;
  x.beginPath();
  x.roundRect(X, Y, w, h, r);
  x.fill();
};

// 지층 단면. 위에서부터 젊은 층, 아래로 갈수록 오래된 층
const GROUND = 420;
const LAYER = 118;
const LAYERS = ["#f3c98b", "#e3a86b", "#c98552", "#a1643d", "#6f4630", "#3f2b24"];
const ERAS = ["2024", "2020", "2016", "2012", "2008", "2004"];

function strata(p: Pen) {
  const { x } = p;
  LAYERS.forEach((color, i) => {
    const top = GROUND + i * LAYER;
    x.fillStyle = color;
    x.beginPath();
    x.moveTo(0, 1130);
    for (let X = 0; X <= W; X += 20) x.lineTo(X, top + Math.sin(X / 90 + i * 1.7) * (i ? 14 : 0));
    x.lineTo(W, 1130);
    x.fill();
    // 자갈
    for (let k = 0; k < 9; k++) {
      const X = (k * 137 + i * 251) % W, Y = top + 30 + (k * 53 + i * 31) % (LAYER - 40);
      p.dot(X, Y, 6 + (k % 3) * 3, "#00000022");
    }
    p.text(ERAS[i], W - 50, top + 72, 34, { color: "#ffffffaa", align: "right" });
  });
  // 잔디
  p.rect(0, GROUND - 14, W, 28, LCD);
  p.rect(0, GROUND - 18, W, 6, INK);
  for (let X = 10; X < W; X += 46) {
    x.fillStyle = INK;
    x.beginPath();
    x.moveTo(X, GROUND - 16);
    x.lineTo(X + 10, GROUND - 40);
    x.lineTo(X + 20, GROUND - 16);
    x.fill();
  }
}

type Face = "cool" | "smile" | "nervous" | "sleep";

// 동글동글한 캐릭터
function blob(p: Pen, X: number, Y: number, face: Face, body: string, legs: boolean) {
  const { x } = p;
  if (legs) {
    p.rect(X - 50, Y + 90, 22, 40, INK);
    p.rect(X + 28, Y + 90, 22, 40, INK);
  }
  x.fillStyle = body;
  x.strokeStyle = INK;
  x.lineWidth = 12;
  x.beginPath();
  x.ellipse(X, Y, 95, 110, 0, 0, 7);
  x.fill();
  x.stroke();
  x.lineCap = "round";
  if (face === "cool") {
    round(p, X - 78, Y - 48, 68, 40, 14, INK);
    round(p, X + 10, Y - 48, 68, 40, 14, INK);
    p.rect(X - 12, Y - 36, 24, 8, INK);
  } else if (face === "sleep") {
    for (const e of [-1, 1]) {
      x.beginPath();
      x.arc(X + e * 38, Y - 30, 16, 0.1, Math.PI - 0.1);
      x.stroke();
    }
    p.text("Z", X + 110, Y - 90, 60, { font: DISPLAY, color: WHITE });
    p.text("z", X + 165, Y - 140, 44, { font: DISPLAY, color: WHITE });
  } else {
    p.dot(X - 38, Y - 28, 14, INK);
    p.dot(X + 38, Y - 28, 14, INK);
  }
  x.beginPath();
  if (face === "nervous") {
    x.moveTo(X - 40, Y + 32);
    for (let k = 1; k <= 4; k++) x.lineTo(X - 40 + k * 20, Y + 32 + (k % 2 ? -12 : 0));
    x.stroke();
    // 식은땀
    x.fillStyle = "#7d8bff";
    x.beginPath();
    x.moveTo(X + 92, Y - 70);
    x.quadraticCurveTo(X + 118, Y - 30, X + 92, Y - 22);
    x.quadraticCurveTo(X + 66, Y - 30, X + 92, Y - 70);
    x.fill();
  } else if (face !== "sleep") {
    x.arc(X, Y + 12, 34, 0.25, Math.PI - 0.25);
    x.stroke();
  }
}

function skeleton(p: Pen, X: number, Y: number) {
  const { x } = p;
  x.strokeStyle = INK;
  x.lineWidth = 8;
  for (let k = 0; k < 4; k++) {
    round(p, X - 70 + k * 6, Y + 40 + k * 34, 140 - k * 12, 18, 9, "#f4ecd8");
  }
  p.rect(X - 7, Y + 30, 14, 160, "#f4ecd8");
  x.fillStyle = "#f4ecd8";
  x.beginPath();
  x.ellipse(X, Y - 40, 70, 64, 0, 0, 7);
  x.fill();
  x.stroke();
  p.dot(X - 26, Y - 44, 16, INK);
  p.dot(X + 26, Y - 44, 16, INK);
  for (let k = -2; k <= 2; k++) p.rect(X + k * 14 - 4, Y - 8, 8, 18, INK);
}

function ammonite(p: Pen, X: number, Y: number) {
  const { x } = p;
  p.dot(X, Y, 96, "#e8d3a8");
  x.strokeStyle = INK;
  x.lineWidth = 10;
  x.beginPath();
  for (let t = 0; t < Math.PI * 6; t += 0.1) {
    const r = 6 + t * 4.6;
    t ? x.lineTo(X + Math.cos(t) * r, Y + Math.sin(t) * r) : x.moveTo(X, Y);
  }
  x.stroke();
  x.beginPath();
  x.arc(X, Y, 96, 0, 7);
  x.stroke();
}

function sparkle(p: Pen, X: number, Y: number, r: number) {
  const { x } = p;
  x.fillStyle = WHITE;
  x.strokeStyle = INK;
  x.lineWidth = 6;
  x.beginPath();
  x.moveTo(X, Y - r);
  x.quadraticCurveTo(X, Y, X + r, Y);
  x.quadraticCurveTo(X, Y, X, Y + r);
  x.quadraticCurveTo(X, Y, X - r, Y);
  x.quadraticCurveTo(X, Y, X, Y - r);
  x.fill();
  x.stroke();
}

const BONE = "#f4ecd8";

// 지층 속 장식 화석: 물고기 뼈, 공룡 뼈, 작은 암모나이트
function fossils(p: Pen) {
  const { x } = p;
  x.strokeStyle = BONE;
  x.lineCap = "round";
  // 물고기 뼈
  const fx = 800, fy = GROUND + LAYER * 0.6;
  x.lineWidth = 8;
  x.beginPath();
  x.moveTo(fx - 70, fy);
  x.lineTo(fx + 50, fy);
  for (let k = 0; k < 5; k++) {
    x.moveTo(fx - 50 + k * 22, fy - 26);
    x.lineTo(fx - 50 + k * 22, fy + 26);
  }
  x.moveTo(fx - 70, fy);
  x.lineTo(fx - 100, fy - 26);
  x.moveTo(fx - 70, fy);
  x.lineTo(fx - 100, fy + 26);
  x.stroke();
  p.dot(fx + 62, fy, 20, BONE);
  p.dot(fx + 66, fy - 4, 5, INK);
  // 공룡 뼈
  const bx = 810, by = GROUND + LAYER * 3.5;
  x.lineWidth = 22;
  x.beginPath();
  x.moveTo(bx - 60, by + 14);
  x.lineTo(bx + 60, by - 14);
  x.stroke();
  for (const [dx, dy] of [[-66, 0], [-58, 28], [58, -28], [66, 0]]) p.dot(bx + dx, by + dy, 17, BONE);
  // 작은 암모나이트
  const ax = 820, ay = GROUND + LAYER * 5 + 60;
  p.dot(ax, ay, 40, "#cdb58a");
  x.strokeStyle = "#3f2b24";
  x.lineWidth = 6;
  x.beginPath();
  for (let t = 0; t < Math.PI * 5; t += 0.15) {
    const r = 3 + t * 2.3;
    t ? x.lineTo(ax + Math.cos(t) * r, ay + Math.sin(t) * r) : x.moveTo(ax, ay);
  }
  x.stroke();
}

function sun(p: Pen) {
  const { x } = p;
  x.strokeStyle = INK;
  x.lineWidth = 8;
  for (let k = 0; k < 8; k++) {
    const t = k * Math.PI / 4;
    x.beginPath();
    x.moveTo(880 + Math.cos(t) * 70, 300 + Math.sin(t) * 70);
    x.lineTo(880 + Math.cos(t) * 92, 300 + Math.sin(t) * 92);
    x.stroke();
  }
  p.dot(880, 300, 52, "#ffd84a");
  x.beginPath();
  x.arc(880, 300, 52, 0, 7);
  x.stroke();
}

// 캐릭터 옆 깊이 표지판
function tag(p: Pen, s: string, Y: number) {
  const { x } = p;
  x.font = `700 40px ${SANS}`;
  const w = x.measureText(s).width + 48;
  round(p, 66, Y - 46, w + 8, 80, 18, INK);
  round(p, 60, Y - 52, w, 80, 18, WHITE);
  x.strokeStyle = INK;
  x.lineWidth = 6;
  x.beginPath();
  x.roundRect(60, Y - 52, w, 80, 18);
  x.stroke();
  p.text(s, 60 + w / 2, Y + 2, 40, { weight: 700, align: "center" });
}

const DEPTH = ["지하 1억 m", "지하 3,000m", "지하 300m", "허리까지 묻힘", "지표면 생존", "공중 부양 중"];

// 타입이 낮을수록 깊이 묻혀 화석이 된다
function scene(p: Pen, type: number) {
  const X = 600;
  if (type < 5) sun(p);
  if (type === 3) blob(p, X, GROUND - 10, "nervous", "#ffd0e3", false);
  strata(p);
  fossils(p);
  if (type === 5) {
    blob(p, X, 250, "cool", LCD, true);
    sparkle(p, X - 170, 200, 34);
    sparkle(p, X + 160, 300, 26);
    sparkle(p, X + 190, 150, 20);
  } else if (type === 4) blob(p, X, GROUND - 150, "smile", LCD, true);
  else if (type === 2) blob(p, X, GROUND + LAYER * 2 + 60, "sleep", "#d9c7cf", false);
  else if (type === 1) skeleton(p, X, GROUND + LAYER * 4 - 10);
  else if (type === 0) ammonite(p, X, GROUND + LAYER * 5 - 10);
  const tagY = [GROUND + LAYER * 5 - 10, GROUND + LAYER * 4, GROUND + LAYER * 2 + 60, GROUND - 90, GROUND - 150, 260][type];
  tag(p, DEPTH[type], tagY);
}

// 카드를 그리고, 화면 낭독용 설명을 돌려준다
export function drawCard(c: HTMLCanvasElement, v: CardView): string {
  const p = createPen(c), t = TYPES[v.type];
  p.rect(0, 0, W, H, WHITE);
  p.rect(0, 0, W, 1130, PALE);
  p.text("늙크크 판독기", 80, 150, 72, { font: DISPLAY });
  scene(p, v.type);
  p.text(v.sample ? "예시" : `${v.correct}/${v.total}`, W - 80, 146, 42, { align: "right", color: MUTE });
  p.text(t.grade, W / 2, 1310, 160, { font: DISPLAY, color: PINK, align: "center", max: 920 });
  p.text(t.line, W / 2, 1420, 62, { weight: 700, align: "center", max: 920 });
  p.text(t.sub, W / 2, 1500, 48, { color: MUTE, align: "center", max: 920 });
  p.rect(80, 1570, 920, 170, INK);
  const f = v.friend, gap = f === null ? 0 : Math.abs(f - v.correct);
  const versus = f === null
    ? `10대 말 ${v.total}개 중 ${v.correct}개 알아들음`
    : gap === 0 ? `친구도 ${f}개. 끼리끼리임`
    : v.correct > f ? `친구는 ${f}개. 내가 ${gap}개 더 앎`
    : `친구는 ${f}개. 내가 ${gap}개 덜 앎`;
  p.text(versus, W / 2, 1676, 62, { weight: 700, color: LCD, align: "center", max: 860 });
  p.text("죄송하지만, 화석이실 수도 있습니다", W / 2, 1830, 42, { color: MUTE, align: "center" });
  return `${t.grade}. ${v.total}개 중 ${v.correct}개 맞힘. ${t.line}. ${f === null ? "" : versus}`;
}
