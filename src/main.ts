import { drawCard, type CardView } from "./card";
import { QUIZ_SIZE, TYPES, WORDS } from "./copy";
import { burst, celebrate } from "./fx";
import { H, W, loadDrawnFonts } from "./pen";
import { SEEDS, chosung, decodeLink, encodeLink, makeQuiz, sameWord, typeFor, type Question } from "./quiz";
import { pageUrl, saveImage, shareLink } from "./share";
import { source, tested, track } from "./stats";

const el = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = el<HTMLCanvasElement>("card");
const msg = el("msg");
const opts = el("opts");
canvas.width = W;
canvas.height = H;

let friend: { seed: number; correct: number } | null = null;
let seed = 0;
let quiz: Question[] = [];
let right: boolean[] = [];
let result: CardView | null = null;
let timer = 0;
let clock = 0; // 문제마다 10초 제한
const LIMIT = 10;
let spin = 0;
let streak = 0;

// 정답/오답 때 찍히는 도장
const YAY = ["폼 미쳤다", "느좋", "야르", "완내스", "맛도리"];
const NAY = ["샤갈", "밤티", "L을 가져가", "스불재", "억텐 금지"];
const pick = (a: string[]) => a[Math.floor(Math.random() * a.length)];

// 애니메이션 클래스를 뺐다 다시 붙여 처음부터 재생한다
const restart = (e: HTMLElement, cls: string) => {
  e.classList.remove(cls);
  void e.offsetWidth;
  e.classList.add(cls);
};

const mark = (t: string) => {
  const m = document.createElement("mark");
  m.textContent = t;
  return m;
};

// 정답률 숫자를 막대와 함께 0부터 올린다
function countUp(node: HTMLElement, to: number) {
  const t0 = performance.now() + 700;
  const step = (now: number) => {
    const p = Math.min(1, Math.max(0, (now - t0) / 1200));
    node.textContent = `${Math.round(to * (1 - (1 - p) ** 3))}%`;
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const say = (t: string) => {
  msg.textContent = t;
};

const show = (id: "home" | "quiz" | "scan" | "result") => {
  for (const s of ["home", "quiz", "scan", "result"]) el(s).hidden = s !== id;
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
  track("start", { seed, vs: !!friend });
  quiz = makeQuiz(seed);
  right = [];
  streak = 0;
  el("combo").textContent = "";
  show("quiz");
  ask();
}

function ask() {
  const i = right.length, q = quiz[i];
  el("count").textContent = `${i + 1} / ${quiz.length}`;
  segs();
  el("stage").className = "";
  el("stamp").classList.remove("go");
  el("kind").textContent = KIND[q.kind];
  startClock();
  el("word").textContent = q.kind === "meaning" ? q.word.word : q.kind === "chosung" ? chosung(q.word.word) : "";
  el("hint").textContent = HINT[q.kind];
  scene(q);
  restart(el(q.kind === "meaning" || q.kind === "chosung" ? "word" : "scene"), "pop");
  if (q.kind === "chosung") return typing(q);
  opts.replaceChildren(...[...q.options, "모르겠음"].map((t, n) => {
    const b = document.createElement("button");
    b.textContent = t;
    b.style.setProperty("--i", String(n));
    if (n < 4) {
      const k = document.createElement("span");
      k.className = "key";
      k.textContent = "ABCD"[n];
      b.prepend(k);
    }
    b.dataset.answer = String(t === q.correct);
    if (n === 4) b.className = "skip";
    b.onclick = () => answer(b, t === q.correct);
    return b;
  }));
}

const KIND: Record<Question["kind"], string> = { meaning: "뜻 맞히기", picture: "그림 퀴즈", situation: "상황 퀴즈", chat: "채팅 빈칸", chosung: "초성 퀴즈" };
const HINT: Record<Question["kind"], string> = { meaning: "이 말 뜻은?", picture: "이 그림에 딱 맞는 말은?", situation: "이럴 때 쓰는 말은?", chat: "빈칸에 들어갈 말은?", chosung: "" };

// 그림, 상황, 채팅 문제의 본문
function scene(q: Question) {
  const box = el("scene");
  box.className = q.kind;
  box.replaceChildren();
  if (q.kind === "picture") q.word.pic!.forEach(([icon, label], n) => {
    if (n) box.append(Object.assign(document.createElement("i"), { textContent: "→" }));
    const d = document.createElement("div"), e = document.createElement("span"), t = document.createElement("small");
    e.textContent = icon;
    t.textContent = label;
    d.append(e, t);
    box.append(d);
  });
  else if (q.kind === "situation") box.textContent = q.word.situation!;
  else if (q.kind === "chat") box.append(...q.word.chat!.map(([t, me]) => {
    const d = document.createElement("div");
    d.className = me ? "me" : "";
    const [a, b] = t.split("___");
    d.append(a);
    if (b !== undefined) {
      const blank = document.createElement("u");
      blank.textContent = "?";
      d.append(blank, b);
    }
    return d;
  }));
  else if (q.kind === "chosung") box.textContent = `뜻: ${q.word.answer}`;
}

// 초성 문제는 직접 입력한다
function typing(q: Question) {
  const f = document.createElement("form"), input = document.createElement("input"), go = document.createElement("button"), skip = document.createElement("button");
  f.className = "typed";
  input.placeholder = "정답 입력";
  input.autocomplete = "off";
  input.setAttribute("aria-label", "초성에 맞는 단어 입력");
  go.textContent = "확인";
  go.className = "main";
  skip.type = "button";
  skip.textContent = "모르겠음";
  skip.className = "skip";
  f.onsubmit = (e) => {
    e.preventDefault();
    if (!input.value.trim()) return input.focus();
    input.disabled = true;
    answer(go, sameWord(input.value, q.correct));
  };
  skip.onclick = () => {
    input.disabled = true;
    answer(skip, false);
  };
  f.append(input, go);
  opts.replaceChildren(f, skip);
  input.focus({ preventScroll: true });
}

// 스토리형 진행 막대: 푼 칸은 정답/오답 색, 지금 칸은 깜빡임
function segs() {
  el("segs").replaceChildren(...quiz.map((_, j) => {
    const d = document.createElement("i");
    d.className = j < right.length ? (right[j] ? "ok" : "no") : j === right.length ? "now" : "";
    return d;
  }));
}

// 남은 시간 막대와 숫자. 다 되면 오답 처리
function startClock() {
  clearInterval(clock);
  const end = performance.now() + LIMIT * 1000, sec = el("sec");
  el("timebar").style.setProperty("--t", `${LIMIT}s`);
  restart(el("timebar"), "run");
  el("timer").className = "";
  sec.textContent = String(LIMIT);
  clock = window.setInterval(() => {
    const left = Math.ceil((end - performance.now()) / 1000);
    sec.textContent = String(Math.max(0, left));
    el("timer").className = left <= 3 ? "hurry" : "";
    if (left > 0) return;
    clearInterval(clock);
    const input = opts.querySelector("input");
    if (input) input.disabled = true;
    answer(null, false, true);
  }, 100);
}

function answer(b: HTMLButtonElement | null, ok: boolean, late = false) {
  clearInterval(clock);
  el("timebar").classList.add("stop");
  const q = quiz[right.length];
  right.push(ok);
  track("answer", { n: right.length, word: q.word.word, kind: q.kind, ok, late, skip: b?.textContent === "모르겠음" });
  for (const o of opts.querySelectorAll("button")) {
    o.disabled = true;
    if (o.dataset.answer === "true") o.classList.add("good");
  }
  segs();
  streak = ok ? streak + 1 : 0;
  el("combo").textContent = streak >= 2 ? `${streak}콤보` : "";
  if (streak >= 2) restart(el("combo"), "go");
  el("stamp").textContent = late ? "타임 오버" : pick(ok ? YAY : NAY);
  restart(el("stamp"), "go");
  if (!ok) b?.classList.add("bad");
  else {
    const r = el("stage").getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, 20 + streak * 8, 1 + streak * 0.1);
  }
  el("stage").className = ok ? "ok" : "no";
  const reveal = q.kind === "meaning" ? q.word.answer : q.word.word;
  el("hint").textContent = ok ? "정답!" : `${late ? "시간 초과!" : "땡!"} 정답은 "${reveal}"`;
  if (q.kind !== "meaning") el("word").textContent = q.word.word;
  timer = window.setTimeout(() => right.length < quiz.length ? ask() : finish(), ok ? 1000 : 1500);
}

function finish() {
  const correct = right.filter(Boolean).length;
  result = { type: typeFor(correct), correct, total: quiz.length, friend: friend?.correct ?? null, sample: false };
  track("finish", { seed, correct, type: TYPES[result.type].grade, vs: friend?.correct ?? null });
  say("");
  el("words").replaceChildren(...quiz.map((q, i) => ({ q, ok: right[i] })).map(({ q, ok }) => {
    const li = document.createElement("li"), w = document.createElement("b"), a = document.createElement("span"), m = document.createElement("i");
    w.textContent = q.word.word;
    a.textContent = q.word.answer;
    m.textContent = ok ? "맞힘" : "틀림";
    li.className = ok ? "" : "miss";
    li.append(w, a, m);
    return li;
  }));
  scan();
}

// 판독 중 연출: 단어가 슬롯머신처럼 돌다가 결과 카드가 뒤집히며 나온다
function scan() {
  show("scan");
  restart(el("scanbar"), "go");
  let k = 0;
  spin = window.setInterval(() => {
    el("scanword").textContent = quiz[k++ % quiz.length].word.word;
  }, 90);
  timer = window.setTimeout(reveal, 1800);
}

function reveal() {
  clearInterval(spin);
  if (!result) return;
  el("holder").append(canvas);
  void paint(result);
  show("result");
  restart(el("holder"), "reveal");
  const pct = Math.round(result.correct / result.total * 100), bar = el("meterbar");
  el("rtitle").replaceChildren("당신은 ", mark(TYPES[result.type].grade));
  bar.style.width = "0";
  void bar.offsetWidth;
  bar.style.width = `${pct}%`;
  countUp(el("pct"), pct);
  el("types").replaceChildren(...TYPES.map((t, i) => {
    const li = document.createElement("li");
    li.textContent = t.grade;
    if (i === result!.type) li.className = "me";
    return li;
  }));
  if (result.type >= 4) window.setTimeout(celebrate, 350);
}

el("start").onclick = () => begin(friend?.seed ?? Math.floor(Math.random() * SEEDS));
// 방금 푼 것과 다른 시드로
el("again").onclick = () => {
  track("again");
  friend = null;
  begin((seed + 1 + Math.floor(Math.random() * (SEEDS - 1))) % SEEDS);
};
el("quit").onclick = () => {
  clearTimeout(timer);
  clearInterval(clock);
  home();
};
el("save").onclick = async () => {
  track("save", { correct: result?.correct });
  if (await saveImage(canvas, `oldkk-${result?.correct ?? ""}.png`) === "manual") {
    el<HTMLImageElement>("shot").src = canvas.toDataURL("image/png");
    el<HTMLDialogElement>("imgdlg").showModal();
  }
};
el("share").onclick = async () => {
  if (!result) return;
  const url = pageUrl() + encodeLink(seed, result.correct),
    text = `나 10대 말 ${result.correct}/${result.total} 맞혀서 "${TYPES[result.type].grade}" 나옴 ㅋㅋ 너는?`,
    r = await shareLink(text, url);
  track("share", { correct: result.correct, how: r });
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
  const correct = friend?.correct ?? 5;
  el("title").replaceChildren(...friend ? ["친구분은 신조어\n", mark(`${correct}개`), " 맞히셨습니다.\n고객님은요?"] : ["죄송하지만,\n", mark("화석"), "이실 수도\n있습니다"]);
  el("start").textContent = friend ? "같은 문제로 정중히 붙기" : "정중히 판독 받기";
  void paint({ type: typeFor(correct), correct, total: QUIZ_SIZE, friend: null, sample: true });
  show("home");
}

function boot() {
  clearTimeout(timer);
  clearInterval(clock);
  clearInterval(spin);
  friend = decodeLink(location.hash);
  home();
}

// 배경에 흐르는 단어. 두 번 이어 붙여서 -50% 이동이 끊김 없이 돈다
el("bg").replaceChildren(...[0, 1, 2, 3].map((row) => {
  const d = document.createElement("div"), line = WORDS.slice(row * 7).concat(WORDS.slice(0, row * 7)).map((w) => w.word).join("  ");
  d.textContent = `${line}  ${line}  `;
  return d;
}));

const tick = ["지금 정중히 판독 중", ...WORDS.map((w) => w.word)].join("  ·  ");
el("ticker").firstElementChild!.textContent = `${tick}  ·  ${tick}  ·  `;

addEventListener("hashchange", boot);
boot();
track("view", { vs: !!friend, ...source() });
void tested().then((n) => {
  if (!n) return;
  el("tested").textContent = `지금까지 ${n.toLocaleString("ko-KR")}명 판독 완료`;
  el("tested").hidden = false;
});

// 퀴즈 보기 버튼을 뺀 나머지 버튼과 링크 클릭을 기록한다 (보기 선택은 answer 이벤트로 따로 남음)
document.addEventListener("click", (e) => {
  const t = (e.target as Element).closest<HTMLElement>("button, a, summary");
  if (!t || t.closest("#opts")) return;
  const name = t.id || t.dataset.track || t.textContent?.trim().slice(0, 20) || "?";
  const screen = document.querySelector<HTMLElement>("main > section:not([hidden])")?.id ?? "";
  track("click", { name, screen });
}, { capture: true });
