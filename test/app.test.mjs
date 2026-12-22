import test from "node:test";
import assert from "node:assert/strict";
import * as L from "../public/logic.js";
import { WORDS, TOPICS } from "../public/content/words.js";
import { GRAMMAR } from "../public/content/grammar.js";
import { WRITING, TEMPLATES } from "../public/content/writing.js";
import { SPEAKING } from "../public/content/speaking.js";
import { READING } from "../public/content/reading.js";
import { LISTENING } from "../public/content/listening.js";
import worker, { readAnswer } from "../src/worker.js";
const NOW = new Date(2027, 2, 28, 10); // the night clocks change in Germany

test("words are complete and unique", () => {
  for (const t of TOPICS) assert.equal(WORDS.filter(w => w.topic === t.id).length, 24, t.id);
  assert.equal(new Set(WORDS.map(w => w.art + w.de)).size, WORDS.length);
  // Progress is stored by position: these must never move.
  assert.deepEqual([WORDS.find(w => w.k === "w_wohnen_0").de, WORDS.find(w => w.k === "w_wohnen_13").de, WORDS.find(w => w.k === "w_meinung_13").de], ["Wohnung", "ruhig", "deshalb"]);
  assert.equal(new Set(WORDS.map(w => w.k)).size, WORDS.length);
  for (const w of WORDS) { assert.ok(["", "der", "die", "das"].includes(w.art), w.de); assert.ok(w.de && /[ऀ-ॿ]/.test(w.ne) && w.ex, w.de); }
});
test("grammar questions have one gap and three different options", () => {
  assert.equal(GRAMMAR.length, 14);
  for (const g of GRAMMAR) { assert.equal(g.q.length, 8, g.id); for (const [q, o, why] of g.q) { assert.equal(q.split("___").length, 2, q); assert.equal(new Set(o).size, 3, q); assert.ok(why); } }
});
test("reading and listening answers exist, with exam-like item counts", () => {
  const count = {};
  for (const ex of [...READING, ...LISTENING]) {
    const qs = ex.parts ? ex.parts.flatMap(p => p.q) : ex.q;
    for (const [q, o, a, why] of qs) { assert.ok(o[a] !== undefined && why, q); assert.equal(new Set(o).size, o.length, q); }
    count[ex.id[0] + ex.teil] = Math.max(count[ex.id[0] + ex.teil] || 0, qs.length);
  }
  assert.deepEqual([count.l1, count.l3, count.l4, count.l5, count.h2, count.h3, count.h4], [6, 7, 7, 4, 5, 7, 8]);
  for (const m of READING.filter(r => r.teil === 3)) { assert.equal(new Set(m.q.map(q => q[2])).size, m.q.length, m.id); assert.ok(m.q.some(q => q[2] === 10), m.id); }
});
test("model texts are near the required length", () => {
  for (const w of WRITING) { const n = L.wordCount(w.model), t = TEMPLATES[w.teil].words; assert.ok(n >= t * .9 && n <= t * 1.4, `${w.id}: ${n} words`); }
});
test("ids are unique and speaking tasks have lines", () => {
  const ids = L.MODULES.flatMap(m => m.list.map(e => e.id)); assert.equal(new Set(ids).size, ids.length);
  assert.deepEqual(L.MODULES.map(m => m.list.length), [18, 15, 18, 13]);
  for (const s of SPEAKING) assert.ok(s.lines.every(l => l.length === 3));
});
test("streak survives an unfinished today and breaks after a gap", () => {
  const day = n => "day_" + L.dayKey(L.addDays(NOW, n));
  assert.equal(L.streak({ [day(-1)]: { c: 1 }, [day(-2)]: { q: 1 } }, NOW), 2);
  assert.equal(L.streak({ [day(0)]: { p: 1 }, [day(-1)]: { c: 1 } }, NOW), 2);
  assert.equal(L.streak({ [day(-2)]: { c: 1 } }, NOW), 0);
  assert.equal(L.daysUntil("2027-03-29", NOW), 1);
});
test("flashcards: ten new a day, forgotten words come back today", () => {
  const S = {}; assert.equal(L.cardQueue(S, NOW).length, 10);
  for (const w of L.cardQueue(S, NOW)) S[w.k] = L.gradeWord(undefined, true, NOW);
  assert.equal(L.cardQueue(S, NOW).length, 0);
  assert.equal(L.cardQueue(S, L.addDays(NOW, 1)).length, 20);
  S[WORDS[0].k] = L.gradeWord(S[WORDS[0].k], false, NOW); assert.equal(L.cardQueue(S, NOW)[0].k, WORDS[0].k);
});
test("daily path starts with writing, then moves on once passed", () => {
  const S = {}; assert.equal(L.nextExercise(S).id, "s1a");
  for (const w of WRITING) S["x_" + w.id] = { s: 70 };
  assert.equal(L.focusModule(S).id, "p");
  assert.equal(L.nextLesson({ check: { known: ["g01"] } }).id, "g02");
});

// Minimal stand-ins for D1 and Workers AI
function fakeEnv(ai) {
  const items = new Map(), usage = new Map();
  const db = { batch: async () => {}, prepare: sql => { let args = []; const s = {
    bind: (...a) => { args = a; return s; }, all: async () => ({ results: [...items].map(([k, r]) => ({ k, v: r.v })) }),
    run: async () => { for (const r of JSON.parse(args[0])) if (!items.has(r.k) || r.t > items.get(r.k).t) items.set(r.k, r); },
    first: async () => { usage.set(args[0], (usage.get(args[0]) || 0) + 1); return usage.get(args[0]); } }; return s; } };
  return { DB: db, AI: { run: ai }, LEARNER_CODE: "learn", COACH_CODE: "coach" };
}
const call = (env, path, body, code) => worker.fetch(new Request("http://x" + path, { method: "POST", headers: code ? { "x-code": code } : {}, body: JSON.stringify(body) }), env);

test("access codes: none is refused, coach can read but not write", async () => {
  const env = fakeEnv();
  assert.equal((await call(env, "/api/sync", {})).status, 401);
  assert.equal((await call({ ...env, LEARNER_CODE: undefined, COACH_CODE: undefined }, "/api/sync", {}, "undefined")).status, 401);
  await call(env, "/api/sync", { items: { cfg: { date: "2027-03-01", t: 5 }, "bad key": { t: 1 } } }, "learn");
  await call(env, "/api/sync", { items: { cfg: { date: "x", t: 9 } } }, "coach");
  assert.deepEqual((await (await call(env, "/api/sync", {}, "coach")).json()).items, { cfg: { date: "2027-03-01", t: 5 } });
  assert.equal((await call(env, "/api/feedback", { id: "s1a", text: "Hallo" }, "coach")).status, 403);
});
test("feedback is cleaned up, retried once and limited per day", async () => {
  let n = 0;
  const env = fakeEnv(async () => (n++ === 0 ? { choices: [{ message: { content: "oops" } }] } : { choices: [{ message: { content: '```json\n{"points":"142","good":"राम्रो","fixes":[{"wrong":"a","right":"b","why":"c"}],"tip":"x"}\n```' } }] }));
  const r = await (await call(env, "/api/feedback", { id: "s1a", text: "Liebe Julia" }, "learn")).json();
  assert.equal(r.points, 100); assert.equal(r.fixes.length, 1);
  let last; for (let i = 0; i < 30; i++) last = await call(env, "/api/feedback", { id: "s1a", text: "Hallo" }, "learn");
  assert.equal(last.status, 429);
  assert.throws(() => readAnswer({ response: "{}" }));
});
