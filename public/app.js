import { WORDS, TOPICS } from "./content/words.js";
import { GRAMMAR } from "./content/grammar.js";
import { TEMPLATES, WRITE_CHECK } from "./content/writing.js";
import { PHRASES, SPEAK_CHECK } from "./content/speaking.js";
import * as L from "./logic.js";

const $ = s => document.querySelector(s);
const app = $("#app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
const ne = n => String(n).replace(/\d/g, d => "०१२३४५६७८९"[d]);
const de = s => `<span lang="de">${md(s)}</span>`;

/* ---------- saved progress ---------- */
const store = {
  get(k, or) { try { return JSON.parse(localStorage.getItem(k)) ?? or; } catch { return or; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* private mode: keep going in memory */ } },
};
const S = store.get("b1", {});
const dirty = new Set(store.get("b1dirty", []));
let code = store.get("b1code", ""), net = code ? "wait" : "off", pushTimer, busy = false;

function save(k, v) {
  S[k] = { ...v, t: Date.now() };
  dirty.add(k);
  store.set("b1", S); store.set("b1dirty", [...dirty]);
  clearTimeout(pushTimer); pushTimer = setTimeout(sync, 1500);
}
const api = (path, body) => fetch(path, { method: "POST", headers: { "content-type": "application/json", "x-code": encodeURIComponent(code) }, body: JSON.stringify(body) });

async function sync() {
  if (!code || busy) return;
  busy = true;
  const keys = [...dirty], sent = Object.fromEntries(keys.map(k => [k, S[k]]));
  try {
    const r = await api("/api/sync", { items: sent });
    if (r.status === 401) net = "bad";
    else if (!r.ok) net = "err";
    else {
      const data = await r.json();
      for (const k of keys) if (S[k].t === sent[k].t) dirty.delete(k);
      const changed = L.merge(S, data.items);
      store.set("b1", S); store.set("b1dirty", [...dirty]);
      net = "ok";
      if (changed && ["", "practice", "words"].includes(route()[0])) render(false);
    }
  } catch { net = "err"; }
  busy = false;
  const el = $("#net"); if (el) el.textContent = netText();
}
const netText = () => ({
  off: "प्रगति यही फोनमा मात्र सुरक्षित छ।", wait: "जोडिँदैछ…", ok: "प्रगति अनलाइन सुरक्षित भयो।",
  bad: "कोड मिलेन। फेरि हेर्नुहोस्।", err: "अहिले इन्टरनेट छैन। प्रगति फोनमा सुरक्षित छ, पछि आफैँ जान्छ।" }[net]);
const doneToday = part => { const k = "day_" + L.dayKey(), d = S[k] || {}; save(k, { ...d, [part]: (d[part] || 0) + 1 }); };
const today = () => S["day_" + L.dayKey()] || {};
const setScore = (id, s, extra = {}) => { save("x_" + id, { s, n: (S["x_" + id]?.n || 0) + 1, ...extra }); doneToday("p"); };

/* ---------- German voice ---------- */
const synth = window.speechSynthesis;
let voices = [], playing = null, keep = [];
const loadVoices = () => { voices = synth ? synth.getVoices().filter(v => /^de/i.test(v.lang)) : []; };
loadVoices(); synth?.addEventListener?.("voiceschanged", loadVoices);
const MALE = /markus|martin|stefan|conrad|viktor|yannick|florian|killian|male\b/i;
function voiceFor(who) {
  const good = [...voices].sort((a, b) => /enhanced|premium|natural/i.test(b.name) - /enhanced|premium|natural/i.test(a.name));
  const men = good.filter(v => MALE.test(v.name)), women = good.filter(v => !MALE.test(v.name));
  if (who === "M" || who === "B") return { v: men[0] || good[0], pitch: men[0] ? 1 : 0.7 };
  if (who === "F2") return { v: women[1] || women[0] || good[0], pitch: women[1] ? 1 : 1.25 };
  return { v: women[0] || good[0], pitch: 1 };
}
function stop() { const was = playing; playing = null; synth?.cancel(); keep = []; if (was) label(was, false); }
const label = (id, on) => document.querySelectorAll(`[data-play="${id}"]`).forEach(b => { b.textContent = on ? "■ रोक्नुहोस्" : b.dataset.label; });
function speak(lines, id = "one", rate = 0.9) {
  if (!synth) return;
  const again = playing === id && id !== "one";
  stop(); if (again) return;
  playing = id; label(id, true);
  // One utterance per sentence: long ones are cut off by some browsers.
  const parts = lines.flatMap(([who, text]) => text.replace(/([.!?:])\s+/g, "$1\n").split("\n").map(t => [who, t]));
  keep = parts.map(([who, t], i) => {
    const u = new SpeechSynthesisUtterance(t), { v, pitch } = voiceFor(who);
    u.lang = "de-DE"; if (v) u.voice = v; u.pitch = pitch; u.rate = rate;
    if (i === parts.length - 1) u.onend = () => { if (playing === id) { playing = null; label(id, false); } };
    return u;
  });
  keep.forEach(u => synth.speak(u));
}
const say = t => `<button class="say" data-a="say" data-v="${esc(t)}" aria-label="सुन्नुहोस्: ${esc(t)}">🔊</button>`.replace("🔊", '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle"><path d="M4 9v6h4l5 4V5L8 9zM16.5 8.5a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/></svg>');
const playBtn = (id, text) => `<button data-a="play" data-play="${id}" data-label="${text}">${text}</button>`;

/* ---------- routing ---------- */
const route = () => location.hash.replace(/^#\/?/, "").split("/");
const go = h => { if (location.hash === h) render(); else location.hash = h; };
let U = {}; // state of the open screen
const top = (title, sub = "", back = "#/", extra = "") =>
  `<header class="top"><a class="back" href="${back}">‹ फर्कनुहोस्</a><h1>${title}</h1>${sub ? `<p class="dim">${sub}</p>` : ""}${extra}</header>`;
const TABS = [["", "आज", '<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>'], ["practice", "अभ्यास", '<path d="M4 20l1-5L16 4l4 4L9 19zM13 7l4 4"/>'],
  ["words", "शब्द", '<path d="M3 5h7a2 2 0 0 1 2 2v13a3 3 0 0 0-3-2H3zM21 5h-7a2 2 0 0 0-2 2v13a3 3 0 0 1 3-2h6z"/>'],
  ["me", "मेरो", '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-5 4-7 8-7s7 2 8 7"/>']];

/* ---------- home ---------- */
const isPhoneBrowser = /iPhone|iPad/.test(navigator.userAgent) && !navigator.standalone;
const scoreText = s => (s == null ? "सुरु भएको छैन" : `${ne(s)}%`);
const modBars = () => `<div class="mods">${L.MODULES.map(m => {
  const s = L.moduleStats(S, m);
  return `<a class="mod" href="#/practice"><p><b><span lang="de">${m.de}</span> · ${m.ne}</b><span>${scoreText(s.score)} <span class="dim">(${ne(s.done)}/${ne(s.total)})</span></span></p>
  <div class="bar"><i class="${s.score >= L.PASS ? "pass" : ""}" style="width:${s.score ?? 0}%"></i></div></a>`; }).join("")}</div>`;

function home() {
  const d = today(), n = L.streak(S), lesson = L.nextLesson(S), ex = L.nextExercise(S), m = L.focusModule(S);
  const left = S.cfg?.date ? L.daysUntil(S.cfg.date) : null;
  const sign = left == null ? '<a href="#/me">परीक्षा मिति राख्नुहोस्</a>' : `<span>${left > 0 ? ne(left) + " दिन बाँकी" : left === 0 ? "आज परीक्षा!" : "परीक्षा सकियो"}</span>`;
  const steps = [["c", "#/cards", "शब्द कार्ड", "१० मिनेट", "आजका शब्द दोहोर्‍याउनुहोस् र १० नयाँ सिक्नुहोस्।"],
    ["g", "#/grammar/" + lesson.id, "व्याकरण", "२० मिनेट", `<span lang="de">${lesson.de}</span> · ${lesson.ne}`],
    ["p", "#/ex/" + ex.id, `<span lang="de">${m.de}</span> अभ्यास`, "३० मिनेट", `<span lang="de">Teil ${ex.teil}: ${ex.title}</span>`]];
  const next = steps.findIndex(s => !d[s[0]]), all = next < 0;
  return `<header class="top hero"><div class="scene">
      <div class="sign"><div><b lang="de">B1</b>${sign}</div></div>
      <div class="streak"><b>${ne(n)}</b>दिन लगातार<div class="week" role="img" aria-label="पछिल्लो सात दिनमा ${L.week(S).filter(x => x.on).length} दिन अभ्यास">${L.week(S).map(x => `<i class="${x.on ? "on" : ""}"></i>`).join("")}</div></div>
    </div></header>
  <div class="pad">
    ${isPhoneBrowser ? `<div class="note"><b>पहिले यो एप होम स्क्रिनमा राख्नुहोस्</b><p>Safari मा Share बटन थिच्नुहोस्, अनि “Add to Home Screen”। त्यसपछि त्यहीँबाट खोल्नुहोस्।</p></div>` : ""}
    ${!S.check ? `<div class="note y"><h2>पहिले सानो जाँच</h2><p>१४ प्रश्न, करिब ५ मिनेट। के याद छ, के छैन भन्ने थाहा हुन्छ। गल्ती भए चिन्ता नगर्नुहोस्।</p><a class="btn main" href="#/check">जाँच सुरु गर्नुहोस्</a></div>` : ""}
    ${all ? `<div class="note ok"><h2>आजको पाठ पूरा भयो!</h2><p>धेरै राम्रो। भोलि फेरि भेटौँला।</p></div>` : ""}
    <section><h2>आजको बाटो</h2><ul class="route">${steps.map((s, i) => `<li class="${d[s[0]] ? "on" : i === next ? "next" : ""}"><a href="${s[1]}"><b>${s[2]}</b><em>${d[s[0]] ? "पूरा" : s[3]}</em><small>${s[4]}</small></a></li>`).join("")}</ul></section>
    <a class="btn main" href="#/round">५ मिनेटको छोटो खेल</a>
    <section><h2>पास हुन ६०% चाहिन्छ</h2><p class="dim" style="margin:4px 0 14px">कालो/सेतो धर्को = ६०%। यो अभ्यासको अङ्क हो, परीक्षाको ग्यारेन्टी होइन।</p>${modBars()}</section>
  </div>`;
}

/* ---------- practice list ---------- */
const sc = x => (x ? `<span class="sc ${x.s >= L.PASS ? "pass" : ""}">${ne(x.s)}%</span>` : '<span class="sc dim">नयाँ</span>');
function practice() {
  const f = L.focusModule(S);
  return `<header class="top"><h1>अभ्यास</h1><p class="dim">जुन पनि रोज्न सकिन्छ। दैनिक पाठमा अहिले: <span lang="de">${f.de}</span></p></header>
  <div class="pad">${L.MODULES.map(m => `<details ${m === f ? "open" : ""}><summary><span lang="de">${m.de}</span> · ${m.ne}</summary><div>
    ${m === f ? "" : `<button class="wide" data-a="focus" data-v="${m.id}">दैनिक पाठमा यही मोड्युल राख्नुहोस्</button>`}
    <ul class="list">${m.list.map(e => `<li><a href="#/ex/${e.id}"><b lang="de">Teil ${e.teil}: ${e.title}</b><small>${e.ne}</small>${sc(S["x_" + e.id])}</a></li>`).join("")}</ul></div></details>`).join("")}
    <details><summary>व्याकरण (<span lang="de">Grammatik</span>)</summary><ul class="list">${GRAMMAR.map(g => `<li><a href="#/grammar/${g.id}"><b lang="de">${g.de}</b><small>${g.ne}</small>${sc(S["g_" + g.id])}</a></li>`).join("")}</ul></details>
  </div>`;
}

/* ---------- flashcards ---------- */
const full = w => (w.art ? `${w.art} ${w.de}` : w.de);
const colored = w => (w.art ? `<span class="a-${w.art}">${w.art}</span> ${esc(w.de)}` : esc(w.de));
function cards() {
  if (!U.queue) U = { queue: L.cardQueue(S), n: 0, seen: 0 };
  const w = U.queue[0];
  if (!w) {
    if (U.seen && !U.saved) { U.saved = true; doneToday("c"); }
    return top("शब्द कार्ड") + `<div class="pad"><div class="note ok"><h2>${U.seen ? "आजका शब्द सकिए!" : "आज दोहोर्‍याउनुपर्ने शब्द छैनन्।"}</h2><p>${ne(L.started(S))} शब्द सुरु गरियो, ${ne(L.learned(S))} राम्ररी याद भयो।</p></div>
      <a class="btn main" href="#/">अर्को चरण</a></div>`;
  }
  const total = U.n + U.queue.length, toDe = (S[w.k]?.b ?? 0) >= 2;
  let inner;
  if (!U.flip) inner = toDe
    ? `<p class="dim">जर्मनमा के भन्छन्?</p><p class="ne">${esc(w.ne)}</p><button class="wide say" data-a="flip">उत्तर हेर्नुहोस्</button>`
    : w.art ? `<p class="w" lang="de">${esc(w.de)}</p><p class="dim">der, die कि das?</p><div class="arts" lang="de">${["der", "die", "das"].map(a => `<button data-a="flip" data-v="${a}">${a}</button>`).join("")}</div>`
      : `<p class="w" lang="de">${esc(w.de)}</p><p class="dim">अर्थ सम्झनुहोस्</p><button class="wide say" data-a="flip">अर्थ हेर्नुहोस्</button>`;
  else inner = `${U.art ? `<p><b>${U.art === w.art ? "✓ सही" : `✗ सही उत्तर: ${w.art}`}</b></p>` : ""}<p class="w" lang="de">${colored(w)}</p><p class="ne">${esc(w.ne)}</p>
    ${w.forms ? `<p class="dim" lang="de">${esc(w.forms)}</p>` : ""}<p lang="de">${esc(w.ex)}</p>${say(full(w) + ". " + w.ex)}`;
  return top("शब्द कार्ड", `${ne(U.n)} / ${ne(total)}`, "#/", `<div class="prog"><i style="width:${(U.n / total) * 100}%"></i></div>`) +
    `<div class="pad"><div class="card"><div>${inner}</div></div>
    ${U.flip ? `<div class="row"><button data-a="grade" data-v="0">बिर्सेँ, फेरि</button><button class="main" data-a="grade" data-v="1">थाहा थियो</button></div>` : ""}
    ${U.undo ? `<button data-a="undo">अघिल्लो कार्ड सच्याउनुहोस्</button>` : ""}</div>`;
}

/* ---------- one-question-at-a-time quiz: grammar, check, 5-minute round ---------- */
const gq = (g, i) => { const [q, o, why] = g.q[i]; return { q, o: L.shuffle(o), a: o[0], why, g: g.id }; };
function startQuiz(kind, items) { U = { kind, items, i: 0, ok: 0, known: [] }; }
function roundItems() {
  const pool = WORDS.filter(w => S[w.k]), src = pool.length >= 8 ? pool : WORDS.slice(0, 14);
  const words = L.shuffle(src).slice(0, 5).map((w, i) => (w.art && i % 2 === 0)
    ? { q: `___ ${w.de}`, o: ["der", "die", "das"], a: w.art, why: `${full(w)} = ${w.ne}` }
    : { q: full(w), hint: "अर्थ के हो?", o: L.shuffle([w.ne, ...L.shuffle(WORDS.filter(x => x.ne !== w.ne && !x.art === !w.art)).slice(0, 2).map(x => x.ne)]), a: w.ne, why: w.ex, ne: true });
  const done = GRAMMAR.filter(g => S["g_" + g.id] || S.check?.known?.includes(g.id)), gs = done.length ? done : GRAMMAR.slice(0, 3);
  const gram = L.shuffle(gs.flatMap(g => g.q.map((_, i) => [g, i]))).slice(0, 5).map(([g, i]) => gq(g, i));
  return L.shuffle([...words, ...gram]);
}
function quiz() {
  const it = U.items[U.i], n = U.items.length;
  const title = { grammar: "अभ्यास", check: "सानो जाँच", round: "छोटो खेल" }[U.kind];
  if (!it) return quizEnd(title, n);
  const shown = it.q.includes("___") ? esc(it.q).replace("___", U.pick != null ? `<u>${esc(it.a)}</u>` : "<u>&nbsp;?&nbsp;</u>") : esc(it.q);
  const right = U.pick === it.a;
  return top(title, `${ne(U.i + 1)} / ${ne(n)}`, "#/", `<div class="prog"><i style="width:${(U.i / n) * 100}%"></i></div>`) + `<div class="pad">
    ${it.hint ? `<p class="dim">${it.hint}</p>` : ""}<p class="big" lang="de">${shown}</p>
    <div class="opts" ${it.ne ? "" : 'lang="de"'}>${it.o.map((o, i) => `<button data-a="pick" data-v="${i}" ${U.pick != null ? "disabled" : ""} class="${U.pick == null ? "" : o === it.a ? "right" : o === U.pick ? "wrong" : ""}">${esc(o)}</button>`).join("")}
      ${U.kind === "check" && U.pick == null ? '<button data-a="pick" data-v="-1" lang="ne">थाहा छैन</button>' : ""}</div>
    ${U.pick != null ? `<div class="note ${right ? "ok" : "no"}" role="status"><b>${right ? "सही!" : `सही उत्तर: ${esc(it.a)}`}</b><p>${esc(it.why)}</p></div>
      <div class="row">${say(it.q.replace("___", it.a))}<button class="main" data-a="nextq" style="flex:3">अर्को</button></div>` : ""}</div>`;
}
function quizEnd(title, n) {
  const p = Math.round((U.ok / n) * 100);
  if (!U.saved) {
    U.saved = true;
    if (U.kind === "grammar") { save("g_" + U.id, { s: p }); doneToday("g"); }
    if (U.kind === "check") save("check", { s: p, known: U.known });
    if (U.kind === "round") doneToday("q");
  }
  const msg = U.kind === "check" ? "अब पाठहरू तपाईंलाई नआउने कुराबाट सुरु हुन्छन्। आएका पाठ पछि छोटकरीमा दोहोर्‍याइन्छ।"
    : p >= 80 ? "एकदम राम्रो!" : p >= 60 ? "राम्रो! पास हुने स्तरमा हुनुहुन्छ।" : "ठिकै छ। गल्तीबाटै सिकिन्छ। फेरि एक पटक गर्नुहोस्।";
  return top(title) + `<div class="pad"><div class="note ${p >= 60 || U.kind === "check" ? "ok" : ""}"><p class="score">${ne(U.ok)}/${ne(n)}</p><p>${msg}</p></div>
    <a class="btn main" href="#/">आजको बाटोमा फर्कनुहोस्</a>${U.kind === "check" ? "" : '<button data-a="again">फेरि गर्नुहोस्</button>'}</div>`;
}
function grammar(id) {
  const g = GRAMMAR.find(x => x.id === id);
  if (!g) return notFound();
  if (U.kind) return quiz();
  return top(`<span lang="de">${g.de}</span>`, g.ne) + `<div class="pad">${g.text.map(t => `<p>${md(t)}</p>`).join("")}
    <h2>उदाहरण</h2><div class="pairs">${g.ex.map(([d, n]) => `<div><b lang="de">${esc(d)}</b><small>${esc(n)}</small>${say(d)}</div>`).join("")}</div>
    <button class="main" data-a="startg" data-v="${g.id}">८ प्रश्नको अभ्यास सुरु</button></div>`;
}

/* ---------- reading and listening ---------- */
const optClass = o => (o.length > 5 ? "many" : o.length === 2 ? "two" : "");
function questions(qs, from) {
  return qs.map(([q, o, a, why, pre], j) => {
    const i = from + j, mine = U.ans[i];
    return `<div class="q">${pre ? `<div class="txt">${de(pre)}</div>` : ""}<p class="t" lang="de">${ne(i + 1)}. ${esc(q)}</p>
      <div class="opts ${optClass(o)}" lang="de" role="group">${o.map((x, n) => `<button id="q${i}-${n}" data-a="ans" data-v="${i},${n}" aria-pressed="${mine === n}" ${U.checked ? "disabled" : ""} class="${!U.checked ? "" : n === a ? "right" : n === mine ? "wrong" : ""}">${esc(x)}</button>`).join("")}</div>
      ${U.checked ? `<p class="why">${mine === a ? "✓" : "✗"} ${esc(why)}</p>` : ""}</div>`;
  }).join("");
}
const allQ = ex => (ex.parts ? ex.parts.flatMap(p => p.q) : ex.q);
function test(ex, m) {
  U.ans ||= [];
  const qs = allQ(ex), open = qs.filter((_, i) => U.ans[i] == null).length;
  let body = "", from = 0;
  if (ex.text) body = `<div class="txt" lang="de">${ex.text.map(t => `<p>${md(t)}</p>`).join("")}</div>${questions(ex.q, 0)}`;
  else {
    body = `${!synth ? '<div class="note no">यो ब्राउजरमा आवाज चल्दैन। iPhone को Safari मा खोल्नुहोस्।</div>' : ""}<p class="dim">परीक्षामा ${ne(ex.plays)} पटक सुनाइन्छ। यहाँ जति पटक पनि सुन्न सकिन्छ।</p>`;
    ex.parts.forEach((p, i) => {
      body += `<section class="pad" style="padding:0"><div class="row">${playBtn("n" + i, "▶ सुन्नुहोस्")}${playBtn("s" + i, "▶ बिस्तारै")}</div>${questions(p.q, from)}
        ${U.checked ? `<details><summary>सुनेको पाठ हेर्नुहोस्</summary><div class="txt" lang="de">${p.lines.map(l => `<p>${esc(l[1])}</p>`).join("")}</div></details>` : ""}</section>`;
      from += p.q.length;
    });
  }
  const got = qs.filter((q, i) => U.ans[i] === q[2]).length;
  return exTop(ex, m) + `<div class="pad"><div class="note"><b>जुक्ति</b><p>${md(ex.tip)}</p></div>${body}
    ${U.checked ? `<div class="note ${got / qs.length >= .6 ? "ok" : "no"}" id="result" tabindex="-1"><p class="score">${ne(got)}/${ne(qs.length)}</p><p>${got / qs.length >= .6 ? "पास हुने स्तर! राम्रो।" : "६०% पुगेन। माथिका कारण पढेर फेरि गर्नुहोस्।"}</p></div><button data-a="retry">फेरि गर्नुहोस्</button><a class="btn main" href="#/">सकियो</a>`
      : `<button class="main" data-a="check">${open ? `जाँच्नुहोस् (${ne(open)} बाँकी)` : "जाँच्नुहोस्"}</button>`}</div>`;
}
const exTop = (ex, m) => top(`<span lang="de">${ex.title}</span>`, `<span lang="de">${m.de}, Teil ${ex.teil}</span> · ${ex.ne}`);

/* ---------- writing ---------- */
const selfCheck = list => `<details ${U.checkOpen ? "open" : ""}><summary>आफैँ जाँच्नुहोस्</summary><div>${list.map((t, i) => `<label class="ck"><input type="checkbox" id="ck${i}">${t}</label>`).join("")}
  <button class="wide" data-a="self">अङ्क राख्नुहोस्</button><p class="dim">प्रत्येक चिनोको २० अङ्क। इमानदार हुनुहोस्, यो तपाईंकै लागि हो।</p></div></details>`;
const saved = id => (S["x_" + id] ? `<div class="note ${S["x_" + id].s >= 60 ? "ok" : ""}" role="status"><b>पछिल्लो अङ्क: ${ne(S["x_" + id].s)}%</b><p class="dim">${S["x_" + id].self ? "आफ्नै मूल्याङ्कन" : "AI को अनुमान, परीक्षकको अङ्क होइन"}</p></div>` : "");
function writing(ex, m) {
  const T = TEMPLATES[ex.teil], f = S["f_" + ex.id], text = S["d_" + ex.id]?.x || "";
  return exTop(ex, m) + `<div class="pad">
    <div class="txt"><p lang="de">${esc(ex.task)}</p>${ex.post ? `<p lang="de"><b>${esc(ex.post[0])}:</b> „${esc(ex.post[1])}“</p>` : ""}<ul class="pts" lang="de">${ex.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>
    <div class="note"><b>करिब ${ne(T.words)} शब्द, ${ne(T.min)} मिनेट</b><p>${T.tip}</p></div>
    <details><summary>तयारी वाक्यहरू (थिचेर राख्नुहोस्)</summary><div class="pairs">${T.lines.map(([d, n], i) => `<div><button class="tap" data-a="insert" data-v="${i}" lang="de">${esc(d)}</button><small>${esc(n)}</small>${say(d.replace(/…/g, ""))}</div>`).join("")}</div></details>
    <details><summary>नमुना उत्तर</summary><div><p class="dim">सुरुमा यो हेरेर सार्नु पनि राम्रो अभ्यास हो। दोस्रो पटक नहेरी लेख्नुहोस्।</p><p class="pre" lang="de" style="margin-top:10px">${esc(ex.model)}</p></div></details>
    <div class="count"><span id="wc">${ne(L.wordCount(text))} / ${ne(T.words)} शब्द</span><button data-a="timer" data-v="${T.min}" id="clock">⏱ ${ne(T.min)}:००</button></div>
    <textarea id="text" lang="de" autocapitalize="sentences" autocorrect="off" spellcheck="false" aria-label="तपाईंको लेखाइ" placeholder="यहाँ लेख्नुहोस् …">${esc(text)}</textarea>
    <button class="main" data-a="ai" id="ai">AI बाट सुझाव लिनुहोस्</button><div id="aimsg" role="status">${f ? feedback(f.r) : ""}</div>
    ${selfCheck(WRITE_CHECK)}${saved(ex.id)}<a class="btn" href="#/">सकियो</a></div>`;
}
const feedback = r => `<div class="note"><p><span class="score">${ne(r.points)}</span> / १००</p><p>${esc(r.good)}</p>
  ${(r.fixes || []).map(x => `<div class="fix"><p lang="de"><s>${esc(x.wrong)}</s><br><b>${esc(x.right)}</b></p><p class="dim">${esc(x.why)}</p></div>`).join("")}
  <p><b>अर्को पटक:</b> ${esc(r.tip)}</p><p class="dim">AI ले गल्ती गर्न सक्छ। अङ्क अनुमान मात्र हो।</p></div>`;

/* ---------- speaking ---------- */
let rec = null;
function speaking(ex, m) {
  const roles = ex.teil !== 2, L2 = ex.lines;
  return exTop(ex, m) + `<div class="pad">
    <div class="txt" lang="de"><p>${esc(ex.task)}</p><ul class="pts">${ex.points.map(p => `<li>${esc(p)}</li>`).join("")}</ul></div>
    <div class="note"><b>कसरी अभ्यास गर्ने</b><p>१. सुन्नुहोस्। २. वाक्यपिच्छे दोहोर्‍याउनुहोस्। ३. ${roles ? "B को वाक्य लुकाएर आफैँ उत्तर दिनुहोस्।" : "नहेरी ३ मिनेट बोल्नुहोस्, आफ्नै जीवनका कुरा राखेर।"} ४. रेकर्ड गरेर सुन्नुहोस्।</p></div>
    <details><summary>तयारी वाक्यहरू (<span lang="de">Redemittel</span>)</summary><div class="pairs">${PHRASES[ex.teil].map(([d, n]) => `<div><b lang="de">${esc(d)}</b><small>${esc(n)}</small>${say(d.replace(/…/g, ""))}</div>`).join("")}</div></details>
    <h2>नमुना</h2><div class="row">${playBtn("all", "▶ पूरै सुन्नुहोस्")}${roles ? `<button data-a="role" aria-pressed="${!!U.hide}">${U.hide ? "B देखाउनुहोस्" : "B लुकाउनुहोस्"}</button>` : ""}</div>
    ${U.hide ? '<p class="dim">धमिलो वाक्यमा औँला राखे देखिन्छ।</p>' : ""}
    <div class="pairs ${U.hide ? "hide" : ""}">${L2.map(([w, d, n]) => `<div class="line ${w}"><p><b class="spk">${roles ? w : "Folie " + w}:</b> <span class="de" lang="de">${esc(d)}</span></p><small>${esc(n)}</small>${say(d)}</div>`).join("")}</div>
    <h2>आफ्नो आवाज रेकर्ड गर्नुहोस्</h2>
    ${navigator.mediaDevices && window.MediaRecorder ? `<button data-a="rec" id="rec">● रेकर्ड सुरु</button><div id="recout">${U.url ? `<audio controls src="${U.url}"></audio>` : ""}</div><p class="dim">रेकर्ड यही फोनमा मात्र रहन्छ र पाना छोडेपछि मेटिन्छ।</p>` : '<p class="dim">यो ब्राउजरमा रेकर्ड मिल्दैन।</p>'}
    ${selfCheck(SPEAK_CHECK)}${saved(ex.id)}<a class="btn main" href="#/">सकियो</a></div>`;
}
async function record() {
  if (rec) { rec.stop(); return; }
  stop();
  const mine = U;
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true }), chunks = [];
    if (mine !== U) { stream.getTracks().forEach(t => t.stop()); return; }
    rec = new MediaRecorder(stream);
    rec.ondataavailable = e => chunks.push(e.data);
    rec.onstop = () => {
      stream.getTracks().forEach(t => t.stop());
      const type = rec.mimeType; rec = null;
      if (mine !== U) return;
      if (U.url) URL.revokeObjectURL(U.url);
      U.url = URL.createObjectURL(new Blob(chunks, { type }));
      $("#recout").innerHTML = `<audio controls src="${U.url}"></audio>`; $("#rec").textContent = "● फेरि रेकर्ड";
    };
    rec.start(); $("#rec").textContent = "■ रेकर्ड रोक्नुहोस्";
  } catch { $("#recout").textContent = "माइक्रोफोन प्रयोग गर्न अनुमति चाहिन्छ। Settings मा गएर अनुमति दिनुहोस्।"; }
}

/* ---------- words and settings ---------- */
function words() {
  return `<header class="top"><h1>शब्दहरू</h1><p class="dim">${ne(L.started(S))} / ${ne(WORDS.length)} सुरु, ${ne(L.learned(S))} याद भयो</p></header>
  <div class="pad"><label>खोज्नुहोस्<input id="find" type="search" placeholder="जर्मन वा नेपाली" autocapitalize="off" autocorrect="off"></label>
  ${TOPICS.map(t => `<details data-topic><summary><span lang="de">${t.de}</span> · ${t.ne}</summary><div>${WORDS.filter(w => w.topic === t.id).map(w => `<div class="w1" data-s="${esc((full(w) + " " + w.ne).toLowerCase())}"><b lang="de">${colored(w)}</b><span>${esc(w.ne)}</span><small lang="de">${esc(w.ex)}</small>${say(full(w) + ". " + w.ex)}</div>`).join("")}</div></details>`).join("")}</div>`;
}
function me() {
  return `<header class="top"><h1>मेरो</h1><p class="dim">जम्मा ${ne(L.activeDays(S))} दिन अभ्यास</p></header><div class="pad">
    <label>परीक्षा मिति<input type="date" id="date" value="${esc(S.cfg?.date || "")}"></label>
    <label>पहुँच कोड<input id="code" value="${esc(code)}" autocapitalize="off" autocorrect="off" autocomplete="off" spellcheck="false"></label>
    <button data-a="code">कोड सुरक्षित गर्नुहोस्</button><p id="net" role="status">${netText()}</p>
    <div class="note"><b>कसले के देख्छ?</b><p>कोड राखेपछि तपाईंको अङ्क, अभ्यासका दिन र लेखेका पाठहरू तपाईंलाई सघाउने व्यक्तिले पनि देख्न सक्छ। आवाजको रेकर्ड कसैले देख्दैन। AI सुझाव माग्दा लेखाइ Cloudflare को AI मा जान्छ, त्यसैले वास्तविक ठेगाना वा फोन नम्बर नलेख्नुहोस्।</p></div>
    <h2>जर्मन आवाज</h2><p>${voices.length ? "जर्मन आवाज तयार छ।" : "जर्मन आवाज भेटिएन।"} अझ राम्रो आवाजका लागि iPhone मा: Settings → Accessibility → Read &amp; Speak (वा Spoken Content) → Voices → German।</p>
    <button data-a="say" data-v="Guten Tag! Ich lerne Deutsch und ich schaffe die Prüfung.">आवाज जाँच्नुहोस्</button>
    <h2>परीक्षा छोटकरीमा</h2><ul class="pts"><li><span lang="de">Lesen</span>: ६५ मिनेट, ३० प्रश्न, १८ सही भए पास</li><li><span lang="de">Hören</span>: ४० मिनेट, ३० प्रश्न, १८ सही भए पास</li><li><span lang="de">Schreiben</span>: ६० मिनेट, ३ पाठ (८०, ८०, ४० शब्द)</li><li><span lang="de">Sprechen</span>: १५ मिनेट तयारी, दुई जनासँगै करिब १५ मिनेट</li><li>प्रत्येक मोड्युल छुट्टै दिन र दोहोर्‍याउन सकिन्छ।</li></ul></div>`;
}
const notFound = () => top("भेटिएन") + '<div class="pad"><a class="btn main" href="#/">सुरुमा जानुहोस्</a></div>';

/* ---------- drawing and actions ---------- */
function screen() {
  const [r, id] = route();
  if (r === "" || r === "home") return home();
  if (r === "practice") return practice();
  if (r === "words") return words();
  if (r === "me") return me();
  if (r === "cards") return cards();
  if (r === "grammar") return grammar(id);
  if (r === "check") { if (!U.kind) startQuiz("check", GRAMMAR.map(g => gq(g, 0))); return quiz(); }
  if (r === "round") { if (!U.kind) startQuiz("round", roundItems()); return quiz(); }
  if (r === "ex") {
    const f = L.findEx(id); if (!f) return notFound();
    return f.m.id === "s" ? writing(f.ex, f.m) : f.m.id === "p" ? speaking(f.ex, f.m) : test(f.ex, f.m);
  }
  return notFound();
}
function render(toTop = true) {
  const focus = document.activeElement?.id, y = scrollY;
  app.innerHTML = screen();
  const cur = route()[0];
  $("#tabs").innerHTML = TABS.map(([r, t, p]) => `<a href="#/${r}" ${cur === r ? 'aria-current="page"' : ""}><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>${t}</a>`).join("");
  if (toTop) scrollTo(0, 0); else { scrollTo(0, y); if (focus) document.getElementById(focus)?.focus({ preventScroll: true }); }
}
let clock = null, draftTimer;
function flushDraft() {
  clearTimeout(draftTimer); draftTimer = null;
  const el = $("#text"), id = U.draft;
  if (el && id && el.value !== (S["d_" + id]?.x || "")) save("d_" + id, { x: el.value });
}
function leave() { flushDraft(); stop(); if (rec) rec.stop(); if (U.url) URL.revokeObjectURL(U.url); clearInterval(clock); clock = null; clearTimeout(draftTimer); U = {}; }
addEventListener("hashchange", () => { leave(); render(); });
addEventListener("pagehide", flushDraft);
document.addEventListener("visibilitychange", () => { if (document.hidden) { flushDraft(); stop(); } else sync(); });
addEventListener("online", sync);

const act = {
  say: v => speak([["F", v]]),
  play: (_, b) => {
    const f = L.findEx(route()[1]), id = b.dataset.play;
    if (id === "all") return speak(f.ex.lines.map(l => [l[0], l[1]]), id);
    speak(f.ex.parts[+id.slice(1)].lines, id, id[0] === "s" ? 0.7 : 0.95);
  },
  focus: v => { save("cfg", { ...S.cfg, focus: v }); render(false); },
  flip: v => { U.flip = true; U.art = v; const w = U.queue[0]; render(); speak([["F", full(w)]]); },
  grade: v => {
    const w = U.queue.shift(), ok = v === "1";
    U.undo = { w, old: S[w.k], ok, n: U.n };
    save(w.k, L.gradeWord(S[w.k], ok));
    if (ok) U.n++; else U.queue.splice(Math.min(5, U.queue.length), 0, w);
    U.seen++; U.flip = false; U.art = null; render();
  },
  undo: () => {
    const { w, old, n } = U.undo;
    U.queue = [w, ...U.queue.filter(x => x !== w)]; U.n = n; U.seen--;
    // Keep a record even if the word was new, so the change also reaches the server.
    save(w.k, old || { b: 0, d: L.dayKey(), n: L.dayKey() });
    U.undo = null; U.flip = true; U.art = null; render();
  },
  startg: v => { const g = GRAMMAR.find(x => x.id === v); startQuiz("grammar", L.shuffle(g.q.map((_, i) => gq(g, i)))); U.id = v; render(); },
  pick: v => {
    const it = U.items[U.i];
    U.pick = +v < 0 ? "" : it.o[+v];
    if (U.pick === it.a) { U.ok++; if (it.g) U.known.push(it.g); }
    render(false); document.querySelector("[data-a=nextq]")?.focus({ preventScroll: true });
    document.querySelector("[data-a=nextq]")?.scrollIntoView({ block: "nearest" });
  },
  nextq: () => { stop(); U.i++; U.pick = null; render(); },
  again: () => { const { kind, id } = U; if (kind === "grammar") return act.startg(id); U = {}; render(); },
  ans: v => { const [i, n] = v.split(",").map(Number); U.ans[i] = n; render(false); },
  check: () => {
    const { ex } = L.findEx(route()[1]), qs = allQ(ex), miss = qs.findIndex((_, i) => U.ans[i] == null);
    if (miss >= 0 && !U.warned) { U.warned = true; $(`#q${miss}-0`).focus(); $(`#q${miss}-0`).scrollIntoView({ block: "center" }); return; }
    stop(); U.checked = true;
    setScore(ex.id, Math.round((qs.filter((q, i) => U.ans[i] === q[2]).length / qs.length) * 100));
    render(false); $("#result").scrollIntoView({ block: "center" }); $("#result").focus({ preventScroll: true });
  },
  retry: () => { U = {}; render(); },
  insert: v => {
    const { ex } = L.findEx(route()[1]), t = $("#text"), line = TEMPLATES[ex.teil].lines[+v][0];
    t.value += (t.value && !/\s$/.test(t.value) ? "\n" : "") + line;
    t.dispatchEvent(new Event("input", { bubbles: true })); t.scrollIntoView({ block: "center" });
  },
  timer: (v, b) => {
    if (clock) { clearInterval(clock); clock = null; b.textContent = `⏱ ${ne(v)}:००`; return; }
    const end = Date.now() + v * 6e4;
    const tick = () => { const s = Math.max(0, Math.round((end - Date.now()) / 1000)), el = $("#clock"); if (!el) return;
      el.textContent = s ? `■ ${ne(Math.floor(s / 60))}:${ne(String(s % 60).padStart(2, "0"))}` : "समय सकियो"; if (!s) { clearInterval(clock); clock = null; } };
    clock = setInterval(tick, 500); tick();
  },
  self: () => {
    const { ex, m } = L.findEx(route()[1]), n = document.querySelectorAll(".ck input:checked").length;
    if (m.id === "s") flushDraft();
    setScore(ex.id, n * 20, { self: 1 });
    render(false); document.querySelector(".note[role=status]")?.scrollIntoView({ block: "center" });
  },
  ai: async (_, b) => {
    const { ex } = L.findEx(route()[1]), out = $("#aimsg"), text = $("#text").value.trim();
    flushDraft();
    const say = t => { out.innerHTML = `<div class="note">${t}</div>`; };
    if (L.wordCount(text) < 15) return say("पहिले कम्तीमा १५ शब्द लेख्नुहोस्।");
    if (!code) return say('AI सुझावका लागि पहुँच कोड चाहिन्छ। <a href="#/me">“मेरो”</a> मा राख्नुहोस्। नभए तल “आफैँ जाँच्नुहोस्” प्रयोग गर्नुहोस्।');
    b.disabled = true; say("AI पढ्दैछ… करिब आधा मिनेट लाग्न सक्छ।");
    try {
      const r = await api("/api/feedback", { id: ex.id, text });
      if (!r.ok) throw new Error(r.status);
      const data = await r.json();
      save("f_" + ex.id, { r: data }); setScore(ex.id, data.points);
      if (out.isConnected) out.innerHTML = feedback(data);
    } catch (e) {
      say(e.message === "429" ? "आजको निःशुल्क AI सीमा सकियो। भोलि फेरि प्रयास गर्नुहोस्।" : e.message === "401" ? "पहुँच कोड मिलेन।" : "AI अहिले उपलब्ध छैन। तल “आफैँ जाँच्नुहोस्” प्रयोग गर्नुहोस्।");
    }
    b.disabled = false;
  },
  role: () => { U.hide = !U.hide; stop(); render(false); },
  rec: record,
  code: () => { code = $("#code").value.trim(); store.set("b1code", code); Object.keys(S).forEach(k => dirty.add(k)); net = code ? "wait" : "off"; $("#net").textContent = netText(); sync(); },
};
app.addEventListener("click", e => { const b = e.target.closest("[data-a]"); if (b && !b.disabled) act[b.dataset.a](b.dataset.v, b); });
app.addEventListener("input", e => {
  if (e.target.id === "text") {
    const { ex } = L.findEx(route()[1]); U.draft = ex.id;
    $("#wc").textContent = `${ne(L.wordCount(e.target.value))} / ${ne(TEMPLATES[ex.teil].words)} शब्द`;
    clearTimeout(draftTimer); draftTimer = setTimeout(flushDraft, 600);
  }
  if (e.target.id === "find") {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll("[data-topic]").forEach(d => {
      let any = false; d.querySelectorAll(".w1").forEach(w => { const hit = w.dataset.s.includes(q); w.hidden = !hit; any ||= hit; });
      d.hidden = !any; d.open = !!q && any;
    });
  }
});
app.addEventListener("change", e => { if (e.target.id === "date") save("cfg", { ...S.cfg, date: e.target.value }); });

render();
sync();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/sw.js").catch(() => {});
