import { QUIZ_SIZE, TYPES, WORDS, type Word } from "./copy";

// 문제 세트 수. 시드가 같으면 친구와 같은 문제를 푼다
export const SEEDS = 100;

export interface Question {
  word: Word;
  options: string[];
}

function random(seed: number) {
  let s = seed * 7919 + 17;
  return () => (s = s * 48271 % 2147483647) / 2147483647;
}

function shuffle<T>(list: T[], r: () => number): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function makeQuiz(seed: number): Question[] {
  const r = random(seed);
  for (let i = 0; i < 5; i++) r();
  return shuffle(WORDS, r).slice(0, QUIZ_SIZE).map((word) => ({ word, options: shuffle([word.answer, ...word.wrong], r) }));
}

export function typeFor(correct: number): number {
  return TYPES.findLastIndex((t) => correct >= t.min);
}

// 친구 대결 링크: #vs-<시드>-<맞힌 개수>
export const encodeLink = (seed: number, correct: number) => `#vs-${seed}-${correct}`;

export function decodeLink(hash: string): { seed: number; correct: number } | null {
  const m = /^#vs-(\d{1,2})-(\d{1,2})$/.exec(hash);
  return m && +m[2] <= QUIZ_SIZE ? { seed: +m[1], correct: +m[2] } : null;
}
