// 꽃가루 효과. 화면 전체를 덮는 캔버스 하나에 그린다
export const REDUCE = matchMedia("(prefers-reduced-motion: reduce)").matches;

const COLORS = ["#ff5fa2", "#d3f36b", "#2b3bff", "#ffffff", "#19141c"];

interface Bit {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  vr: number;
  s: number;
  c: string;
}

let cv: HTMLCanvasElement | null = null;
let bits: Bit[] = [];
let raf = 0;

function canvas(): HTMLCanvasElement {
  if (!cv) {
    cv = document.createElement("canvas");
    cv.id = "fx";
    cv.setAttribute("aria-hidden", "true");
    document.body.append(cv);
  }
  const d = devicePixelRatio || 1;
  if (cv.width !== innerWidth * d) {
    cv.width = innerWidth * d;
    cv.height = innerHeight * d;
  }
  return cv;
}

function tick() {
  const c = canvas(), x = c.getContext("2d")!, d = devicePixelRatio || 1;
  x.setTransform(d, 0, 0, d, 0, 0);
  x.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter((b) => b.y < innerHeight + 40);
  for (const b of bits) {
    b.vy += 0.35;
    b.vx *= 0.99;
    b.x += b.vx;
    b.y += b.vy;
    b.r += b.vr;
    x.save();
    x.translate(b.x, b.y);
    x.rotate(b.r);
    x.fillStyle = b.c;
    x.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2);
    x.restore();
  }
  raf = bits.length ? requestAnimationFrame(tick) : 0;
}

// (x, y)에서 위로 터지는 꽃가루. power가 클수록 높이 튄다
export function burst(x: number, y: number, n: number, power = 1) {
  if (REDUCE) return;
  canvas();
  for (let i = 0; i < n; i++) {
    bits.push({
      x, y,
      vx: (Math.random() - 0.5) * 14 * power,
      vy: -(Math.random() * 10 + 5) * power,
      r: Math.random() * 6,
      vr: (Math.random() - 0.5) * 0.4,
      s: 8 + Math.random() * 10,
      c: COLORS[i % COLORS.length],
    });
  }
  if (!raf) raf = requestAnimationFrame(tick);
}

export function celebrate() {
  burst(innerWidth * 0.15, innerHeight, 90, 1.6);
  burst(innerWidth * 0.85, innerHeight, 90, 1.6);
}
