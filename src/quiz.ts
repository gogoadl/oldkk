import { FAKES, QUIZ_SIZE, TYPES, WORDS, type Word } from "./copy";

// 문제 세트 수. 시드가 같으면 친구와 같은 문제를 푼다
export const SEEDS = 100;

// meaning: 단어 보고 뜻 고르기, picture: 그림 보고 단어, situation: 상황 보고 단어,
// chat: 채팅 빈칸에 단어, chosung: 초성과 뜻 보고 단어 입력
export type Kind = "meaning" | "picture" | "situation" | "chat" | "chosung";

export interface Question {
  word: Word;
  kind: Kind;
  options: string[]; // chosung은 비어 있음
  correct: string; // 고르면 정답인 보기 (chosung은 단어)
}

// 한 판의 문제 타입 구성
const MIX: Kind[] = ["meaning", "meaning", "meaning", "picture", "picture", "situation", "situation", "chat", "chat", "chosung"];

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

const HANGUL = /^[가-힣 ]+$/;

function fits(w: Word, k: Kind) {
  if (k === "picture") return !!w.pic;
  if (k === "situation") return !!w.situation;
  if (k === "chat") return !!w.chat;
  if (k === "chosung") return HANGUL.test(w.word);
  return true;
}

export function makeQuiz(seed: number): Question[] {
  const r = random(seed);
  for (let i = 0; i < 5; i++) r();
  const pool = shuffle(WORDS, r);
  const used = new Set<Word>();
  return shuffle(MIX, r).slice(0, QUIZ_SIZE).map((want) => {
    let word = pool.find((w) => !used.has(w) && fits(w, want));
    const kind = word ? want : "meaning";
    word ??= pool.find((w) => !used.has(w))!;
    used.add(word);
    if (kind === "meaning") return { word, kind, options: shuffle([word.answer, ...word.wrong], r), correct: word.answer };
    if (kind === "chosung") return { word, kind, options: [], correct: word.word };
    // 진짜 단어 하나와 그럴듯한 가짜 단어 둘을 섞어 소거법으로 못 풀게 한다
    const real = shuffle(WORDS.filter((w) => w !== word), r)[0].word;
    const others = [real, ...shuffle(FAKES, r).slice(0, 2)];
    return { word, kind, options: shuffle([word.word, ...others], r), correct: word.word };
  });
}

const CHO = "ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ";
export const chosung = (t: string) =>
  [...t].map((c) => {
    const n = c.charCodeAt(0) - 0xac00;
    return n >= 0 && n < 11172 ? CHO[Math.floor(n / 588)] : c;
  }).join("");

// 띄어쓰기와 문장부호는 무시하고 비교
const norm = (t: string) => t.replace(/[\s.,!?~]/g, "").toLowerCase();
export const sameWord = (a: string, b: string) => norm(a) === norm(b) && norm(a) !== "";

export function typeFor(correct: number): number {
  return TYPES.findLastIndex((t) => correct >= t.min);
}

// 친구 대결 링크: #vs-<시드>-<맞힌 개수>
export const encodeLink = (seed: number, correct: number) => `#vs-${seed}-${correct}`;

export function decodeLink(hash: string): { seed: number; correct: number } | null {
  const m = /^#vs-(\d{1,2})-(\d{1,2})$/.exec(hash);
  return m && +m[2] <= QUIZ_SIZE ? { seed: +m[1], correct: +m[2] } : null;
}
