// 결과 카드 캔버스 크기 (9:16)
export const W = 1080;
export const H = 1920;

export const PINK = "#ff5fa2";
export const INK = "#19141c";
export const WHITE = "#ffffff";
export const LCD = "#d3f36b";
export const BLUE = "#2b3bff";
export const MUTE = "#6d6470";
export const PALE = "#f1e9ee";

export const DISPLAY = '"Black Han Sans",sans-serif';
export const SANS = '"IBM Plex Sans KR",sans-serif';

export interface TextOptions {
  font?: string;
  weight?: number;
  color?: string;
  align?: CanvasTextAlign;
  max?: number;
}

export interface Pen {
  x: CanvasRenderingContext2D;
  text(v: string | number, X: number, Y: number, size: number, opts?: TextOptions): void;
  rect(X: number, Y: number, w: number, h: number, color: string): void;
  dot(X: number, Y: number, r: number, color: string): void;
}

// 캔버스에 그린 글자를 폰트별로 모아 두었다가, 웹폰트가 그 글자를 받아 오게 한다
const drawn = new Map<string, string>();

export async function loadDrawnFonts(): Promise<void> {
  await Promise.allSettled([...drawn].map(([font, text]) => document.fonts.load(font, [...new Set(text)].join(""))));
  drawn.clear();
}

export function createPen(c: HTMLCanvasElement): Pen {
  const x = c.getContext("2d")!;
  return {
    x,
    text(v, X, Y, size, { font = SANS, weight = 600, color = INK, align = "left", max = 0 } = {}) {
      const s = String(v), w = font === DISPLAY ? 400 : weight;
      x.textAlign = align;
      x.fillStyle = color;
      x.font = `${w} ${size}px ${font}`;
      if (max) {
        // 너비를 넘으면 글자 크기를 줄여 맞춘다
        const m = x.measureText(s).width;
        if (m > max) x.font = `${w} ${Math.floor(size * max / m)}px ${font}`;
      }
      const key = `${w} 40px ${font}`;
      drawn.set(key, (drawn.get(key) ?? "") + s);
      x.fillText(s, X, Y);
    },
    rect(X, Y, w, h, color) {
      x.fillStyle = color;
      x.fillRect(X, Y, w, h);
    },
    dot(X, Y, r, color) {
      x.fillStyle = color;
      x.beginPath();
      x.arc(X, Y, r, 0, 7);
      x.fill();
    },
  };
}
