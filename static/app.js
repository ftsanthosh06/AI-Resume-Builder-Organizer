const $ = id => document.getElementById(id);
const FIELDS = [["name","Full name"],["email","Email"],["phone","Phone"],["location","Location"],["links","Links (GitHub, LinkedIn)"]];
const AREAS = [["objective","Career objective",3],["education","Education (one per line)",3],["skills","Skills (comma separated)",2],
  ["projects","Projects (one per line: Title - what you built and used)",5],["experience","Experience / internships (one per line)",3],
  ["certifications","Certifications (one per line)",2]];
let rid = null;

async function api(path, method = "GET", body) {
  const r = await fetch("/api" + path, {method, headers: {"Content-Type": "application/json"}, body: body && JSON.stringify(body)});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Something went wrong.");
  return j;
}
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

$("form").innerHTML = FIELDS.map(([k,l]) => `<label for="f-${k}">${l}</label><input id="f-${k}">`).join("") +
  AREAS.map(([k,l,n]) => `<label for="f-${k}">${l}</label><textarea id="f-${k}" rows="${n}"></textarea>`).join("");
const keys = [...FIELDS, ...AREAS].map(f => f[0]);
const getData = () => Object.fromEntries(keys.map(k => [k, $("f-" + k).value]));
const setData = d => keys.forEach(k => $("f-" + k).value = (d && d[k]) || "");

function preview() {
  const d = getData();
  const sec = (t, k, list) => d[k].trim() ? `<h3>${t}</h3>` + (list ? d[k].split("\n").filter(x => x.trim()).map(x => `<p>• ${esc(x)}</p>`).join("") : `<p>${esc(d[k])}</p>`) : "";
  $("preview").innerHTML = `<h2>${esc(d.name) || "Your name"}</h2><p class="c">${["email","phone","location","links"].map(k => esc(d[k])).filter(Boolean).join(" | ")}</p>` +
    sec("Objective","objective") + sec("Education","education",1) + sec("Skills","skills") + sec("Projects","projects",1) + sec("Experience","experience",1) + sec("Certifications","certifications",1);
}
document.addEventListener("input", e => { if (e.target.id.startsWith("f-")) preview(); });

async function loadList() {
  const rows = await api("/resumes");
  $("list").innerHTML = rows.map(r => `<li data-id="${r.id}" class="${r.id === rid ? "on" : ""}">${esc(r.title)}</li>`).join("") || "<li>No resumes yet. Create one.</li>";
}
$("list").onclick = async e => { const id = e.target.dataset.id; if (id) openResume(+id); };
async function openResume(id) {
  const r = await api("/resumes/" + id);
  rid = id; $("title").value = r.title; setData(r.data); preview(); $("result").innerHTML = ""; loadList();
}
$("b-new").onclick = async () => {
  const {id} = await api("/resumes", "POST", {title: "New resume", data: {}});
  await openResume(id);
};
$("b-save").onclick = async () => {
  if (!rid) return alert("Create a resume first.");
  await api("/resumes/" + rid, "PUT", {title: $("title").value, data: getData()});
  loadList(); $("b-save").textContent = "Saved"; setTimeout(() => $("b-save").textContent = "Save", 1200);
};
$("b-pdf").onclick = async () => { if (!rid) return; await $("b-save").onclick(); location.href = `/api/resumes/${rid}/pdf`; };

$("b-an").onclick = async () => {
  if (!rid) return alert("Create or open a resume first.");
  try {
    const r = await api(`/resumes/${rid}/analyze`, "POST", {data: getData(), job_title: $("jt").value, job_description: $("jd").value});
    const chips = (a, c) => a.map(x => `<span class="chip ${c}">${esc(x)}</span>`).join("") || "<em>None</em>";
    $("result").innerHTML = `<div class="score"><b>${r.score}%</b><div class="bar"><i style="width:${r.score}%"></i></div></div>
      <p>Skill coverage ${r.coverage}% · Text similarity ${r.similarity}%</p>
      <h2>Matched skills</h2>${chips(r.matched, "")}<h2>Missing skills</h2>${chips(r.missing, "miss")}
      <h2>Suggestions</h2>${r.suggestions.map(s => `<p>• ${esc(s)}</p>`).join("")}
      <p><small>This is a guide, not an official ATS score. Only add skills you truly have.</small></p>`;
  } catch (e) { $("result").innerHTML = `<p class="err">${esc(e.message)}</p>`; }
};

async function enter(name) {
  $("a-err").textContent = "";
  $("auth").hidden = true; $("app").hidden = false; $("who").textContent = name;
  await loadList(); const first = $("list").querySelector("li[data-id]"); if (first) await openResume(+first.dataset.id); else preview();
}
async function auth(path) {
  $("a-err").textContent = "";
  try {
    const j = await api(path, "POST", {name: $("a-name").value, email: $("a-email").value, password: $("a-pass").value});
    await enter(j.name);
  } catch (e) { $("a-err").textContent = e.message; }
}
$("b-login").onclick = () => auth("/login");
$("b-reg").onclick = () => auth("/register");
$("b-out").onclick = async () => { await api("/logout", "POST"); location.reload(); };
api("/me").then(j => enter(j.name)).catch(() => {});
