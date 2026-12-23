import { drawCard, type CardView } from "./card";
import { VERDICTS } from "./copy";
import { H, W, loadDrawnFonts } from "./pen";
import { SEEDS, decodeLink, encodeLink, makeQuiz, verdictFor, type Question } from "./quiz";
import { pageUrl, saveImage, shareLink } from "./share";

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = el<HTMLCanvasElement>("card");
const msg = el("msg");
const opts = el("opts");
canvas.width = W;
canvas.height = H;

let friend: { seed: number; index: number } | null = null;
let seed = 0;
let quiz: Question[] = [];
let right: boolean[] = [];
let result: CardView | null = null;
let timer = 0;

const say = (t: string) => {
  msg.textContent = t;
};

const show = (id: "home" | "quiz" | "result") => {
  for (const s of ["home", "quiz", "result"]) el(s).hidden = s !== id;
  document.body.dataset.view = id;
  scrollTo(0, 0);
};

// 웹폰트가 늦게 오면 한 번 더 그린다. 그사이 화면이 바뀌었으면 건너뛴다
async function paint(v: CardView) {
  canvas.setAttribute("aria-label", drawCard(canvas, v));
  await loadDrawnFonts();
  if (!result || v === result) drawCard(canvas, v);
}

function begin(next: number) {
  seed = next;
  quiz = makeQuiz(seed);
  right = [];
  show("quiz");
  ask();
}

function ask() {
  const i = right.length, q = quiz[i];
  el("count").textContent = `${i + 1} / ${quiz.length}`;
  el("bar").style.width = `${i / quiz.length * 100}%`;
  el("word").textContent = q.word.word;
  el("hint").textContent = "이 말 뜻은?";
  el("stage").className = "";
  opts.replaceChildren(...[...q.options, "모르겠음"].map((t, n) => {
    const b = document.createElement("button");
    b.textContent = t;
    b.dataset.answer = String(t === q.word.answer);
    if (n === 4) b.className = "skip";
    b.onclick = () => answer(b, t === q.word.answer);
    return b;
  }));
}

function answer(b: HTMLButtonElement, ok: boolean) {
  const q = quiz[right.length];
  right.push(ok);
  for (const o of opts.querySelectorAll("button")) {
    o.disabled = true;
    if (o.dataset.answer === "true") o.classList.add("good");
  }
  if (!ok) b.classList.add("bad");
  el("stage").className = ok ? "ok" : "no";
  el("hint").textContent = `${ok ? "정답" : "땡"}. ${q.word.year}년쯤 유행한 말`;
  timer = window.setTimeout(() => right.length < quiz.length ? ask() : finish(), ok ? 850 : 1500);
}

function finish() {
  const { index, verdict } = verdictFor(quiz, right);
  result = { index, verdict, correct: right.filter(Boolean).length, total: quiz.length, friend: friend?.index ?? null, sample: false };
  el("holder").append(canvas);
  void paint(result);
  say("");
  el("words").replaceChildren(...quiz.map((q, i) => ({ q, ok: right[i] })).sort((a, b) => a.q.word.year - b.q.word.year).map(({ q, ok }) => {
    const li = document.createElement("li"), y = document.createElement("span"), w = document.createElement("b"), a = document.createElement("span"), m = document.createElement("i");
    y.textContent = String(q.word.year);
    w.textContent = q.word.word;
    a.textContent = q.word.answer;
    m.textContent = ok ? "맞힘" : "틀림";
    li.className = ok ? "" : "miss";
    li.append(y, w, a, m);
    return li;
  }));
  show("result");
}

el("start").onclick = () => begin(friend?.seed ?? Math.floor(Math.random() * SEEDS));
// 방금 푼 것과 다른 시드로
el("again").onclick = () => {
  friend = null;
  begin((seed + 1 + Math.floor(Math.random() * (SEEDS - 1))) % SEEDS);
};
el("quit").onclick = () => {
  clearTimeout(timer);
  home();
};
el("save").onclick = async () => {
  if (await saveImage(canvas, `oldkk-${result?.verdict.year ?? ""}.png`) === "manual") {
    el<HTMLImageElement>("shot").src = canvas.toDataURL("image/png");
    el<HTMLDialogElement>("imgdlg").showModal();
  }
};
el("share").onclick = async () => {
  if (!result) return;
  const url = pageUrl() + encodeLink(seed, result.index), top = result.index === VERDICTS.length - 1,
    text = `나 유행어 ${result.verdict.year}년${top ? " 최신 버전 나옴" : "에 멈춤"} ㅋㅋ 너는 몇 년도냐`,
    r = await shareLink(text, url);
  if (r === "copied") say("링크 복사됨. 친구한테 붙여넣으면 끝.");
  if (r === "manual") {
    const t = el<HTMLTextAreaElement>("link");
    t.value = `${text}\n${url}`;
    el<HTMLDialogElement>("linkdlg").showModal();
    t.select();
  }
};
el("imgclose").onclick = () => el<HTMLDialogElement>("imgdlg").close();
el("linkclose").onclick = () => el<HTMLDialogElement>("linkdlg").close();

function home() {
  result = null;
  el("poster").append(canvas);
  const index = friend?.index ?? 2;
  el("title").textContent = friend ? `친구는 ${VERDICTS[index].year}년에 멈췄다.\n너는?` : "너의 유행어는\n몇 년도에 멈췄냐";
  el("start").textContent = friend ? "같은 문제로 붙기" : "판독 시작";
  void paint({ index, verdict: VERDICTS[index], correct: 0, total: 10, friend: null, sample: true });
  show("home");
}

function boot() {
  clearTimeout(timer);
  friend = decodeLink(location.hash);
  home();
}

addEventListener("hashchange", boot);
boot();
