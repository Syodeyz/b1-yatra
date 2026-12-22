// Pure functions shared by the app, the coach page and the tests.
import { WORDS } from "./content/words.js";
import { GRAMMAR } from "./content/grammar.js";
import { WRITING } from "./content/writing.js";
import { SPEAKING } from "./content/speaking.js";
import { READING } from "./content/reading.js";
import { LISTENING } from "./content/listening.js";

export const PASS = 60;
export const MODULES = [
  { id: "s", de: "Schreiben", ne: "लेखाइ", list: WRITING },
  { id: "p", de: "Sprechen", ne: "बोलाइ", list: SPEAKING },
  { id: "l", de: "Lesen", ne: "पढाइ", list: READING },
  { id: "h", de: "Hören", ne: "सुनाइ", list: LISTENING },
];
export const findEx = id => {
  for (const m of MODULES) { const ex = m.list.find(e => e.id === id); if (ex) return { m, ex }; }
  return null;
};

export const dayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n, 12);
export const daysUntil = (date, now = new Date()) => {
  const [y, m, d] = date.split("-").map(Number);
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())) / 864e5);
};

// Newest change of each item wins. Returns true if `into` changed.
export function merge(into, from) {
  let changed = false;
  for (const [k, v] of Object.entries(from || {}))
    if (v && typeof v === "object" && (!into[k] || (v.t || 0) > (into[k].t || 0))) { into[k] = v; changed = true; }
  return changed;
}

const active = day => !!day && !!(day.c || day.g || day.p || day.q);
export function streak(S, now = new Date()) {
  let d = active(S["day_" + dayKey(now)]) ? now : addDays(now, -1), n = 0;
  while (active(S["day_" + dayKey(d)])) { n++; d = addDays(d, -1); }
  return n;
}
export const week = (S, now = new Date()) =>
  Array.from({ length: 7 }, (_, i) => { const d = addDays(now, i - 6); return { d, on: active(S["day_" + dayKey(d)]) }; });
export const activeDays = S => Object.keys(S).filter(k => k.startsWith("day_") && active(S[k])).length;

export function moduleStats(S, m) {
  const got = m.list.map(e => S["x_" + e.id]).filter(Boolean);
  return { done: got.length, total: m.list.length,
    score: got.length ? Math.round(got.reduce((a, x) => a + x.s, 0) / got.length) : null };
}
const finished = (S, m) => { const s = moduleStats(S, m); return s.done === s.total && s.score >= PASS; };
export const focusModule = S =>
  MODULES.find(m => m.id === S.cfg?.focus) || MODULES.find(m => !finished(S, m)) || MODULES[0];
const lowest = (list, score) => list.reduce((a, b) => (score(b) < score(a) ? b : a));
export function nextExercise(S) {
  const m = focusModule(S);
  return m.list.find(e => !S["x_" + e.id]) || lowest(m.list, e => S["x_" + e.id].s);
}
export function nextLesson(S) {
  const known = S.check?.known || [];
  const open = GRAMMAR.filter(g => !S["g_" + g.id]);
  return open.find(g => !known.includes(g.id)) || open[0] || lowest(GRAMMAR, g => S["g_" + g.id].s);
}

// Flashcards: box 0–5, each correct answer moves a word one box up.
const STEP = [0, 1, 3, 7, 16, 35];
export const NEW_PER_DAY = 10, MAX_DUE = 25;
export function gradeWord(rec, ok, now = new Date()) {
  const b = ok ? Math.min(5, (rec?.b ?? 0) + 1) : 0;
  return { b, d: dayKey(addDays(now, STEP[b])), n: rec?.n || dayKey(now) };
}
export function cardQueue(S, now = new Date()) {
  const today = dayKey(now);
  const due = WORDS.filter(w => S[w.k] && S[w.k].d <= today).sort((a, b) => (S[a.k].d < S[b.k].d ? -1 : 1)).slice(0, MAX_DUE);
  const startedToday = WORDS.filter(w => S[w.k]?.n === today).length;
  const fresh = WORDS.filter(w => !S[w.k]).slice(0, Math.max(0, NEW_PER_DAY - startedToday));
  return [...due, ...fresh];
}
export const learned = S => WORDS.filter(w => S[w.k]?.b >= 3).length;
export const started = S => WORDS.filter(w => S[w.k]).length;

export const wordCount = t => (t.trim().match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;
export function shuffle(a, rnd = Math.random) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
