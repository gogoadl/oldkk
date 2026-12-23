import { ERAS, KID, NEWEST_COUNT, VERDICTS, type Verdict, type Word } from "./copy";

// 문제 세트 수. 시드가 같으면 친구와 같은 문제를 푼다
export const SEEDS = 100;

export interface Question {
  era: number;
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
  const picked = ERAS.flatMap((e, era) => shuffle(e.words, r).slice(0, era === ERAS.length - 1 ? NEWEST_COUNT : 1).map((word) => ({ era, word })));
  return shuffle(picked, r).map((q) => ({ ...q, options: shuffle([q.word.answer, ...q.word.wrong], r) }));
}

// "앞에서 c개 시대까지만 안다"는 가정이 답안과 가장 잘 맞는 c. 동점이면 더 젊은 쪽
function stoppedAt(quiz: Question[], right: boolean[]): number {
  let best = 0, bestFit = -1;
  for (let c = 0; c <= ERAS.length; c++) {
    const fit = quiz.filter((q, i) => right[i] === (q.era < c)).length;
    if (fit >= bestFit) {
      best = c;
      bestFit = fit;
    }
  }
  return best;
}

export function verdictFor(quiz: Question[], right: boolean[]): { index: number; verdict: Verdict } {
  const index = stoppedAt(quiz, right), base = VERDICTS[index];
  const oldRight = quiz.filter((q, i) => q.era < 3 && right[i]).length;
  return { index, verdict: index === ERAS.length && oldRight === 0 ? { ...base, ...KID } : base };
}

// 친구 대결 링크: #vs-<시드>-<판정 번호>
export const encodeLink = (seed: number, index: number) => `#vs-${seed}-${index}`;

export function decodeLink(hash: string): { seed: number; index: number } | null {
  const m = /^#vs-(\d{1,2})-(\d)$/.exec(hash);
  return m && VERDICTS[+m[2]] ? { seed: +m[1], index: +m[2] } : null;
}
