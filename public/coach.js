import * as L from "./logic.js";
import { WORDS } from "./content/words.js";
import { GRAMMAR } from "./content/grammar.js";
import { WRITING } from "./content/writing.js";
const app = document.getElementById("app");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const when = t => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
let code = ""; try { code = localStorage.getItem("b1coach") || ""; } catch { /* storage blocked */ }

const login = msg => { app.innerHTML = `<header class="top"><h1>B1 progress</h1></header><form class="pad"><label>Coach code<input id="code" type="password" autocomplete="off"></label><button class="main">Show progress</button><p role="alert">${msg || ""}</p></form>`; };
app.addEventListener("submit", e => { e.preventDefault(); code = document.getElementById("code").value.trim(); load(); });
app.addEventListener("click", e => {
  if (e.target.id === "reload") load();
  if (e.target.id === "out") { try { localStorage.removeItem("b1coach"); } catch { /* storage blocked */ } code = ""; login(); }
});

async function load() {
  if (!code) return login();
  try {
    const r = await fetch("/api/sync", { method: "POST", headers: { "content-type": "application/json", "x-code": encodeURIComponent(code) }, body: "{}" });
    if (r.status === 401) return login("That code is not right.");
    if (!r.ok) throw 0;
    try { localStorage.setItem("b1coach", code); } catch { /* storage blocked */ }
    show((await r.json()).items);
  } catch { login("Could not load progress. Check the connection and try again."); }
}
function show(S) {
  const last = Math.max(0, ...Object.values(S).map(x => x.t || 0)), left = S.cfg?.date ? L.daysUntil(S.cfg.date) : null;
  const weak = GRAMMAR.filter(g => S["g_" + g.id]?.s < 70), hard = WORDS.filter(w => S[w.k]?.b === 0);
  const texts = WRITING.filter(w => S["d_" + w.id]?.x).sort((a, b) => S["d_" + b.id].t - S["d_" + a.id].t);
  app.innerHTML = `<header class="top"><h1>B1 progress</h1><p class="dim">${last ? "Last activity: " + when(last) : "No activity yet"}</p></header><div class="pad">
    <div class="facts"><p><b>${L.streak(S)}</b>day streak</p><p><b>${L.activeDays(S)}</b>days practised</p><p><b>${L.week(S).filter(x => x.on).length}/7</b>days this week</p>
      <p><b>${L.learned(S)}</b>of ${WORDS.length} words learned</p><p><b>${left ?? "–"}</b>${left == null ? "no exam date set" : "days to the exam"}</p></div>
    <h2>Modules, pass mark 60%</h2><p class="dim">Average of the latest practice scores. Speaking is always self-rated.</p>
    <div class="mods">${L.MODULES.map(m => { const s = L.moduleStats(S, m); return `<div class="mod"><p><b>${m.de}</b><span>${s.score == null ? "Not started" : s.score + "%"} <span class="dim">(${s.done} of ${s.total} tasks)</span></span></p><div class="bar"><i class="${s.score >= L.PASS ? "pass" : ""}" style="width:${s.score ?? 0}%"></i></div></div>`; }).join("")}</div>
    <h2>Needs work</h2><p>${weak.length ? "Grammar: " + weak.map(g => `<b lang="de">${g.de}</b> ${Number(S["g_" + g.id].s)}%`).join(", ") : "No weak grammar topics so far."}</p>
    <p>${hard.length ? `Words she keeps forgetting: <span lang="de">${hard.slice(0, 20).map(w => esc(w.de)).join(", ")}</span>` : ""}</p>
    <h2>Her writing</h2>${texts.length ? texts.map(w => { const f = S["f_" + w.id]?.r, x = S["x_" + w.id];
      return `<details><summary><span lang="de">${esc(w.title)}</span>${x ? ` · ${Number(x.s)}%${x.self ? " self-rated" : ""}` : ""} · ${when(S["d_" + w.id].t)}</summary><div><p class="pre" lang="de">${esc(S["d_" + w.id].x)}</p>${f ? `<div class="fix"><p>${esc(f.good)}</p>${(f.fixes || []).map(i => `<p lang="de"><s>${esc(i.wrong)}</s> → <b>${esc(i.right)}</b></p>`).join("")}<p>${esc(f.tip)}</p></div>` : ""}</div></details>`; }).join("") : "<p>Nothing written yet.</p>"}
    <div class="row"><button id="reload">Refresh</button><button id="out">Forget code</button></div></div>`;
}
load();
