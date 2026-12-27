const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

const TEMPLATES = [
  { id: "wps-executive", name: "Executive Classic", badge: "Corporate", cat: "corporate", kind: "resume", accent: "#1e40af", font: "sans", desc: "Corporate top-bar header with crisp section dividers." },
  { id: "kickresume-modern", name: "Modern Banner", badge: "Modern", cat: "modern", kind: "resume", accent: "#be123c", font: "sans", desc: "Bold full-bleed header banner with modern skill pills." },
  { id: "canva-twocol", name: "Creative Two-Column", badge: "Two-Column", cat: "twocol", kind: "resume", accent: "#7c3aed", font: "sans", desc: "Two-column layout with tinted sidebar for skills & info." },
  { id: "ats-classic", name: "ATS Standard", badge: "ATS-Friendly", cat: "ats", kind: "resume", accent: "#1f2937", font: "serif", desc: "Traditional centered serif layout built for ATS parsers." },
  { id: "minimal-mono", name: "Minimalist Clean", badge: "Minimalist", cat: "corporate", kind: "resume", accent: "#0f3d42", font: "mono", desc: "Clean whitespace-driven layout with subtle uppercase labels." },
  { id: "tech-compact", name: "Tech Compact", badge: "Engineering", cat: "modern", kind: "resume", accent: "#047857", font: "sans", desc: "High-density engineering layout with split header." },
  { id: "cv-academic", name: "Academic CV", badge: "Curriculum Vitae", cat: "cv", kind: "cv", accent: "#0f3d42", font: "serif", desc: "Formal academic CV with double-ruled header for research & teaching." },
  { id: "cv-executive", name: "Executive CV", badge: "Curriculum Vitae", cat: "cv", kind: "cv", accent: "#1e40af", font: "sans", desc: "Comprehensive multi-section CV with bold left accent bar." },
  { id: "cv-research", name: "Research & Technical CV", badge: "Curriculum Vitae", cat: "cv", kind: "cv", accent: "#047857", font: "sans", desc: "Two-column CV highlighting skills, education, and publications." }
];

const SAMPLE_CV = {
  name: "Dr. Maya Lin",
  email: "maya.lin@university.edu",
  phone: "+1 (555) 890-1122",
  location: "Boston, MA",
  links: "orcid.org/0000-0002-1234 | scholar.google.com/mayalin",
  objective: "Research Scientist & Lecturer specializing in Natural Language Processing, Machine Learning, and distributed systems with 12+ peer-reviewed publications.",
  skills: "Python, PyTorch, TensorFlow, NLP, Machine Learning, PostgreSQL, Docker, AWS, LaTeX",
  experience: "Assistant Professor of Computer Science | Boston Tech University | 2022 - Present | Leading NLP lab of 6 researchers; taught Graduate Machine Learning.\nPostdoctoral Research Fellow | MIT CSAIL | 2020 - 2022 | Published 5 papers on efficient transformer architectures.",
  education: "Ph.D. in Computer Science | Stanford University | 2016 - 2020 | Dissertation: Low-Resource Neural Language Modeling\nB.S. in Mathematics & CS | UC Berkeley | 2012 - 2016 | Summa Cum Laude",
  projects: "OpenEval Benchmark (Journal of ML Research, 2024) | Python, PyTorch | Standardized evaluation suite adopted by 40+ research groups.\nMultilingual Corpus Toolkit (ACL 2023) | NLP, Docker | Open-source pipeline for low-resource text alignment.",
  certifications: "NSF CAREER Award Finalist | National Science Foundation | 2024\nAWS Machine Learning Specialty | Amazon Web Services | 2023",
  _entries: {
    experience: [
      { title: "Assistant Professor of Computer Science", org: "Boston Tech University", dates: "2022 - Present", desc: "Leading NLP lab of 6 researchers; taught Graduate Machine Learning." },
      { title: "Postdoctoral Research Fellow", org: "MIT CSAIL", dates: "2020 - 2022", desc: "Published 5 papers on efficient transformer architectures." }
    ],
    education: [
      { title: "Ph.D. in Computer Science", org: "Stanford University", dates: "2016 - 2020", desc: "Dissertation: Low-Resource Neural Language Modeling" },
      { title: "B.S. in Mathematics & CS", org: "UC Berkeley", dates: "2012 - 2016", desc: "Summa Cum Laude" }
    ],
    projects: [
      { title: "OpenEval Benchmark (JMLR 2024)", org: "Python, PyTorch", dates: "2024", desc: "Standardized evaluation suite adopted by 40+ research groups." },
      { title: "Multilingual Corpus Toolkit (ACL 2023)", org: "NLP, Docker", dates: "2023", desc: "Open-source pipeline for low-resource text alignment." }
    ],
    certifications: [
      { title: "NSF CAREER Award Finalist", org: "National Science Foundation", dates: "2024", desc: "" },
      { title: "AWS Machine Learning Specialty", org: "Amazon Web Services", dates: "2023", desc: "" }
    ]
  }
};

const SAMPLE_RESUME = {
  name: "Alex Rivera",
  email: "alex.rivera@example.com",
  phone: "+1 (555) 234-8910",
  location: "Austin, TX",
  links: "github.com/arivera | linkedin.com/in/arivera",
  objective: "Full-Stack Software Engineer with 4+ years of experience building scalable web applications, REST APIs, and intuitive user interfaces.",
  skills: "Python, Flask, JavaScript, TypeScript, React, PostgreSQL, Docker, AWS, Git",
  experience: "Senior Software Engineer | CloudScale Inc. | 2023 - Present | Led migration to microservices reducing API latency by 38%.\nSoftware Engineer | FinPulse | 2021 - 2023 | Built React + Flask analytics dashboards for 50k+ monthly users.",
  education: "B.S. in Computer Science | University of Texas | 2017 - 2021 | GPA 3.85, Dean's List",
  projects: "ResumeForge | Python, Flask, Vanilla JS | Built an ATS resume analyzer and multi-template PDF builder.\nTaskFlow | React, PostgreSQL | Real-time kanban board with drag-and-drop workflows.",
  certifications: "AWS Certified Developer – Associate | Amazon Web Services | 2023",
  _entries: {
    experience: [
      { title: "Senior Software Engineer", org: "CloudScale Inc.", dates: "2023 - Present", desc: "Led migration to microservices reducing API latency by 38%." },
      { title: "Software Engineer", org: "FinPulse", dates: "2021 - 2023", desc: "Built React + Flask analytics dashboards for 50k+ monthly users." }
    ],
    education: [
      { title: "B.S. in Computer Science", org: "University of Texas", dates: "2017 - 2021", desc: "GPA 3.85, Dean's List" }
    ],
    projects: [
      { title: "ResumeForge", org: "Python, Flask, Vanilla JS", dates: "2025", desc: "Built an ATS resume analyzer and multi-template PDF builder." },
      { title: "TaskFlow", org: "React, PostgreSQL", dates: "2024", desc: "Real-time kanban board with drag-and-drop workflows." }
    ],
    certifications: [
      { title: "AWS Certified Developer – Associate", org: "Amazon Web Services", dates: "2023", desc: "" }
    ]
  }
};

const DEFAULT_STYLE = { template: "wps-executive", accent_color: "#0f3d42", font: "sans", spacing: "normal", page_size: "A4" };
const ENTRY_SECTIONS = [
  { key: "experience", label: "Experience", tPh: "Role / Job Title", oPh: "Company", dPh: "2023 - Present", descPh: "Key achievements & metrics" },
  { key: "education", label: "Education", tPh: "Degree / Program", oPh: "University / School", dPh: "2020 - 2024", descPh: "GPA, honors, coursework" },
  { key: "projects", label: "Projects", tPh: "Project Name", oPh: "Tech Stack", dPh: "2025", descPh: "What you built & impact" },
  { key: "certifications", label: "Certifications", tPh: "Certificate Title", oPh: "Issuing Organization", dPh: "2024", descPh: "Credential ID or notes" }
];

let isGuest = false;
let currentUser = "";
let rid = null;
let resumesCache = [];
let dashViewMode = "grid";
let zoomLevel = 0.9;
let dragState = null;

let editorData = {
  name: "", email: "", phone: "", location: "", links: "", objective: "", skills: "",
  experience: "", education: "", projects: "", certifications: "",
  _entries: { experience: [], education: [], projects: [], certifications: [] },
  _style: { ...DEFAULT_STYLE }
};

async function api(path, method = "GET", body) {
  const r = await fetch("/api" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: body !== undefined ? JSON.stringify(body) : undefined
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Something went wrong.");
  return j;
}

let toastTimer = null;
function showToast(msg) {
  const el = $("app-toast");
  if (!msg) { el.hidden = true; el.textContent = ""; return; }
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 5000);
}

function parseLinesToEntries(text) {
  if (!text || !String(text).trim()) return [];
  return String(text).split("\n").filter(l => l.trim()).map(line => {
    const parts = line.split("|").map(p => p.trim());
    if (parts.length >= 3) {
      return { title: parts[0], org: parts[1], dates: parts[2], desc: parts.slice(3).join(" | ") };
    }
    const dash = line.split(" - ");
    if (dash.length >= 2) {
      return { title: dash[0].trim(), org: "", dates: "", desc: dash.slice(1).join(" - ").trim() };
    }
    return { title: line.trim(), org: "", dates: "", desc: "" };
  });
}

function entriesToText(entries) {
  return (entries || [])
    .filter(e => e.title || e.org || e.dates || e.desc)
    .map(e => [e.title, e.org, e.dates, e.desc].filter(Boolean).join(" | "))
    .join("\n");
}

function normalizeResumeData(raw) {
  const d = raw && typeof raw === "object" ? raw : {};
  const style = { ...DEFAULT_STYLE, ...(d._style || {}) };
  const entries = {};
  ENTRY_SECTIONS.forEach(s => {
    if (d._entries && Array.isArray(d._entries[s.key])) {
      entries[s.key] = d._entries[s.key].map(e => ({
        title: e.title || "", org: e.org || "", dates: e.dates || "", desc: e.desc || ""
      }));
    } else {
      entries[s.key] = parseLinesToEntries(d[s.key]);
    }
  });
  return {
    name: d.name || "", email: d.email || "", phone: d.phone || "",
    location: d.location || "", links: d.links || "",
    objective: d.objective || "", skills: d.skills || "",
    experience: d.experience || entriesToText(entries.experience),
    education: d.education || entriesToText(entries.education),
    projects: d.projects || entriesToText(entries.projects),
    certifications: d.certifications || entriesToText(entries.certifications),
    _entries: entries,
    _style: style
  };
}

function renderEntriesHTML(entries) {
  return (entries || []).filter(e => e.title || e.org || e.dates || e.desc).map(e => `
    <div class="r-entry">
      <div class="r-entry-head"><span>${esc(e.title)}</span><span>${esc(e.dates)}</span></div>
      ${e.org ? `<div class="r-entry-sub">${esc(e.org)}</div>` : ""}
      ${e.desc ? `<div class="r-entry-desc">${esc(e.desc)}</div>` : ""}
    </div>
  `).join("");
}

function renderResumeHTML(raw, overrideStyle) {
  const d = normalizeResumeData(raw);
  const st = { ...d._style, ...(overrideStyle || {}) };
  const contact = [d.email, d.phone, d.location, d.links].filter(Boolean).map(esc).join(" · ");
  const header = `<div class="r-header-box"><h2 class="r-name">${esc(d.name) || "Your Name"}</h2>${contact ? `<p class="r-contact">${contact}</p>` : ""}</div>`;
  const summary = d.objective.trim() ? `<div class="r-sec-title">Summary</div><p>${esc(d.objective)}</p>` : "";
  const skillList = d.skills.split(",").map(s => s.trim()).filter(Boolean);
  const skillsHtml = skillList.length ? `<div class="r-sec-title">Skills</div><div class="r-skills">${skillList.map(s => `<span class="r-pill">${esc(s)}</span>`).join("")}</div>` : "";

  const sec = (title, key) => {
    const html = renderEntriesHTML(d._entries[key]);
    return html ? `<div class="r-sec-title">${title}</div>${html}` : "";
  };

  if (st.template === "canva-twocol" || st.template === "cv-research") {
    return `${header}<div class="r-twocol">
      <div class="r-side">${skillsHtml}${sec("Education", "education")}${sec("Certifications", "certifications")}</div>
      <div class="r-main">${summary}${sec("Experience", "experience")}${sec(st.template === "cv-research" ? "Research & Publications" : "Projects", "projects")}</div>
    </div>`;
  }
  const projLabel = st.template && st.template.startsWith("cv-") ? "Publications & Research" : "Projects";
  return `${header}${summary}${sec("Experience", "experience")}${sec(projLabel, "projects")}${skillsHtml}${sec("Education", "education")}${sec("Certifications", "certifications")}`;
}

function applySheetClasses(el, style) {
  const st = { ...DEFAULT_STYLE, ...(style || {}) };
  el.style.setProperty("--accent", st.accent_color || "#0f3d42");
  el.className = `resume-sheet page-${(st.page_size || "A4").toLowerCase()} font-${st.font || "sans"} space-${st.spacing || "normal"} tpl-${st.template || "wps-executive"}`;
}

/* --- Landing Page --- */
function renderLandingSample(tplId) {
  const tpl = TEMPLATES.find(t => t.id === tplId) || TEMPLATES[0];
  const sample = tpl.kind === "cv" ? SAMPLE_CV : SAMPLE_RESUME;
  const el = $("land-sample-canvas");
  el.style.setProperty("--accent", tpl.accent);
  el.className = `paper-mini font-${tpl.font} tpl-${tpl.id}`;
  el.innerHTML = renderResumeHTML(sample, { template: tpl.id, accent_color: tpl.accent, font: tpl.font });
}

function buildTemplateCardHTML(tpl, btnLabel = "Use Template") {
  const sample = tpl.kind === "cv" ? SAMPLE_CV : SAMPLE_RESUME;
  const thumbHtml = renderResumeHTML(sample, { template: tpl.id, accent_color: tpl.accent, font: tpl.font });
  return `<div class="tpl-card" data-cat="${tpl.cat}">
    <div class="tpl-thumb"><div class="tpl-thumb-inner font-${tpl.font} tpl-${tpl.id}" style="--accent:${tpl.accent}">${thumbHtml}</div></div>
    <div class="tpl-meta">
      <div class="tpl-meta-top"><h3>${esc(tpl.name)}</h3><span class="badge">${esc(tpl.badge)}</span></div>
      <p>${esc(tpl.desc)}</p>
      <button class="use-tpl-btn" data-tpl="${tpl.id}">${btnLabel}</button>
    </div>
  </div>`;
}

function initLanding() {
  renderLandingSample("wps-executive");
  $("land-tpl-grid").innerHTML = TEMPLATES.slice(0, 4).map(t => buildTemplateCardHTML(t, "Try Template")).join("");
  document.querySelectorAll("[data-sample-tpl]").forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll("[data-sample-tpl]").forEach(b => b.classList.remove("on"));
      btn.classList.add("on");
      renderLandingSample(btn.dataset.sampleTpl);
    };
  });
}

/* --- Screen Switching --- */
function showTopScreen(name) {
  $("landing").hidden = name !== "landing";
  $("auth").hidden = name !== "auth";
  $("app").hidden = name !== "app";
  $("public-view").hidden = name !== "public";
  const bot = $("toucan-bot");
  if (bot) bot.hidden = (name === "auth" || name === "public");
}

function updateNavSlider(activeTab) {
  const slider = $("app-nav-slider");
  if (!slider || !activeTab) return;
  if (activeTab.offsetWidth === 0) return;
  slider.style.width = `${activeTab.offsetWidth}px`;
  slider.style.transform = `translate3d(${activeTab.offsetLeft}px, -50%, 0)`;
  slider.style.opacity = "1";
}

function showWorkspaceView(view) {
  $("view-templates").hidden = view !== "templates";
  $("view-cv").hidden = view !== "cv";
  $("view-ats").hidden = view !== "ats";
  $("view-dashboard").hidden = view !== "dashboard";
  $("view-editor").hidden = view !== "editor";
  const bot = $("toucan-bot");
  const panel = $("toucan-panel");
  const toggleBtn = $("b-toucan-toggle");
  const quiet = view === "templates" || view === "cv";
  if (bot) bot.classList.toggle("is-quiet", quiet);
  if (quiet && panel && !panel.hidden) {
    panel.hidden = true;
    panel.classList.remove("is-expanded");
    if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
  }
  let activeTab = null;
  document.querySelectorAll(".nav-tab").forEach(t => {
    const isCurrent = t.dataset.nav === view;
    t.classList.toggle("on", isCurrent);
    if (isCurrent) {
      t.setAttribute("aria-current", "page");
      activeTab = t;
    } else {
      t.removeAttribute("aria-current");
    }
  });
  requestAnimationFrame(() => updateNavSlider(activeTab));
  window.scrollTo({ top: 0, behavior: "smooth" });
}
window.addEventListener("resize", () => {
  const cur = document.querySelector(".nav-tab[aria-current='page']");
  if (cur && !$("app").hidden) updateNavSlider(cur);
});

/* --- Templates Gallery & CV Gallery --- */
function renderTemplatesGallery(cat = "all") {
  const resumeTemplates = TEMPLATES.filter(t => t.kind === "resume");
  const list = cat === "all" ? resumeTemplates : resumeTemplates.filter(t => t.cat === cat);
  $("tpl-gallery").innerHTML = list.map(t => buildTemplateCardHTML(t, "Use Template")).join("");
}

function renderCVGallery() {
  const cvTemplates = TEMPLATES.filter(t => t.kind === "cv");
  $("cv-gallery").innerHTML = cvTemplates.map(t => buildTemplateCardHTML(t, "Use CV Template")).join("");
}

document.addEventListener("click", async e => {
  const tplBtn = e.target.closest(".use-tpl-btn");
  if (!tplBtn) return;
  const tpl = TEMPLATES.find(t => t.id === tplBtn.dataset.tpl) || TEMPLATES[0];
  await startWithTemplate(tpl);
});

$("tpl-filters").onclick = e => {
  const btn = e.target.closest("[data-cat]");
  if (!btn) return;
  $("tpl-filters").querySelectorAll("[data-cat]").forEach(b => b.classList.remove("on"));
  btn.classList.add("on");
  renderTemplatesGallery(btn.dataset.cat);
};

async function startWithTemplate(tpl) {
  const sample = tpl.kind === "cv" ? SAMPLE_CV : SAMPLE_RESUME;
  const base = normalizeResumeData(sample);
  base._style = { template: tpl.id, accent_color: tpl.accent, font: tpl.font, spacing: "normal", page_size: "A4" };
  const docLabel = tpl.kind === "cv" ? "CV" : "Resume";
  const { id } = await api("/resumes", "POST", { title: `${tpl.name} ${docLabel}`, data: base });
  await enterWorkspace("editor");
  await openResume(id);
  showToast(`Created ${docLabel.toLowerCase()} using ${tpl.name}.`);
}

/* --- Dashboard --- */
async function loadDashboard() {
  if (isGuest) {
    $("dash-cards").innerHTML = `<div class="feat-card"><p>Sign in or create an account to save multiple resumes to your cloud dashboard, export PDFs, and share public links.</p><button onclick="openAuth()">Sign in / Create account</button></div>`;
    return;
  }
  resumesCache = await api("/resumes");
  renderDashboard();
}

function renderDashboard() {
  const container = $("dash-cards");
  container.className = dashViewMode === "list" ? "dash-list" : "dash-grid";
  if (!resumesCache.length) {
    container.innerHTML = `<div class="feat-card"><h3>No saved resumes yet</h3><p class="sub">Pick a template to create your first resume.</p><button id="b-dash-pick">Browse Templates</button></div>`;
    const b = $("b-dash-pick");
    if (b) b.onclick = () => showWorkspaceView("templates");
    return;
  }
  container.innerHTML = resumesCache.map(r => {
    const tpl = TEMPLATES.find(t => t.id === r.template) || TEMPLATES[0];
    const thumbHtml = renderResumeHTML({ ...SAMPLE_RESUME, name: r.name || r.title }, { template: tpl.id, accent_color: r.accent_color || tpl.accent, font: tpl.font });
    return `<div class="dash-card" data-id="${r.id}">
      <div class="tpl-thumb"><div class="tpl-thumb-inner font-${tpl.font} tpl-${tpl.id}" style="--accent:${esc(r.accent_color || tpl.accent)}">${thumbHtml}</div></div>
      <div class="dash-body">
        <div>
          <p class="dash-title">${esc(r.title)}</p>
          <div class="dash-sub">${esc(tpl.name)} · Updated ${esc(r.updated_at)} ${r.is_public ? '<span class="badge pub">Public</span>' : ""}</div>
        </div>
        <div class="dash-actions">
          <button class="btn-sm" data-act="edit">Edit</button>
          <button class="ghost btn-sm" data-act="dup">Duplicate</button>
          <button class="ghost btn-sm" data-act="ren">Rename</button>
          <button class="ghost btn-sm" data-act="pdf">PDF</button>
          <button class="ghost btn-sm" data-act="share">Share</button>
          <button class="ghost btn-sm danger" data-act="del">Delete</button>
        </div>
      </div>
    </div>`;
  }).join("");
}

$("dash-cards").onclick = async e => {
  const actBtn = e.target.closest("[data-act]");
  if (!actBtn) return;
  const card = actBtn.closest(".dash-card");
  const id = +card.dataset.id;
  const act = actBtn.dataset.act;
  if (act === "edit") return openResume(id);
  if (act === "dup") {
    await api(`/resumes/${id}/duplicate`, "POST");
    showToast("Resume duplicated.");
    return loadDashboard();
  }
  if (act === "ren") {
    const cur = resumesCache.find(x => x.id === id);
    const next = prompt("Enter new resume title:", cur ? cur.title : "");
    if (!next || !next.trim()) return;
    const full = await api(`/resumes/${id}`);
    await api(`/resumes/${id}`, "PUT", { title: next.trim(), data: full.data });
    showToast("Resume renamed.");
    return loadDashboard();
  }
  if (act === "pdf") {
    location.href = `/api/resumes/${id}/pdf`;
    return;
  }
  if (act === "share") {
    await openShareModalFor(id);
    return;
  }
  if (act === "del") {
    if (!confirm("Delete this resume? This cannot be undone.")) return;
    await api(`/resumes/${id}`, "DELETE");
    if (rid === id) rid = null;
    showToast("Resume deleted.");
    return loadDashboard();
  }
};

$("b-dash-grid").onclick = () => {
  dashViewMode = "grid";
  $("b-dash-grid").classList.add("on-toggle");
  $("b-dash-list").classList.remove("on-toggle");
  renderDashboard();
};
$("b-dash-list").onclick = () => {
  dashViewMode = "list";
  $("b-dash-list").classList.add("on-toggle");
  $("b-dash-grid").classList.remove("on-toggle");
  renderDashboard();
};
$("b-new").onclick = async () => {
  if (isGuest) return showWorkspaceView("templates");
  const { id } = await api("/resumes", "POST", { title: "Untitled Resume", data: normalizeResumeData({}) });
  await openResume(id);
};

/* --- Split-Screen Editor --- */
function syncFlatStrings() {
  ENTRY_SECTIONS.forEach(s => {
    editorData[s.key] = entriesToText(editorData._entries[s.key]);
  });
}

function renderEditorForm() {
  const contactFields = [
    ["name", "Full name", "text"],
    ["email", "Email", "email"],
    ["phone", "Phone", "text"],
    ["location", "Location", "text"],
    ["links", "Links (GitHub, LinkedIn, Portfolio)", "text"]
  ];
  const contactHtml = `<details class="acc-item" open>
    <summary>Contact Info</summary>
    <div class="acc-body">
      ${contactFields.map(([k, l, t]) => `<label for="f-${k}">${l}</label><input id="f-${k}" type="${t}" value="${esc(editorData[k])}">`).join("")}
    </div>
  </details>`;

  const summaryHtml = `<details class="acc-item" open>
    <summary>Summary</summary>
    <div class="acc-body">
      <label for="f-objective">Career Objective / Summary</label>
      <textarea id="f-objective" rows="3">${esc(editorData.objective)}</textarea>
    </div>
  </details>`;

  const skillsHtml = `<details class="acc-item">
    <summary>Skills</summary>
    <div class="acc-body">
      <label for="f-skills">Skills (comma separated)</label>
      <textarea id="f-skills" rows="2">${esc(editorData.skills)}</textarea>
    </div>
  </details>`;

  const entrySectionsHtml = ENTRY_SECTIONS.map(sec => {
    const items = editorData._entries[sec.key] || [];
    const cardsHtml = items.map((item, idx) => `
      <div class="entry-card" draggable="true" data-sec="${sec.key}" data-idx="${idx}">
        <div class="entry-card-head">
          <span class="drag-handle" title="Drag to reorder">⋮⋮ Entry ${idx + 1}</span>
          <div class="entry-btns">
            <button type="button" class="ghost btn-sm" data-move="up" data-sec="${sec.key}" data-idx="${idx}" ${idx === 0 ? "disabled" : ""}>↑</button>
            <button type="button" class="ghost btn-sm" data-move="down" data-sec="${sec.key}" data-idx="${idx}" ${idx === items.length - 1 ? "disabled" : ""}>↓</button>
            <button type="button" class="ghost btn-sm danger" data-del-entry="${sec.key}" data-idx="${idx}">✕</button>
          </div>
        </div>
        <div class="entry-grid">
          <input placeholder="${sec.tPh}" data-efield="title" data-sec="${sec.key}" data-idx="${idx}" value="${esc(item.title)}">
          <input placeholder="${sec.dPh}" data-efield="dates" data-sec="${sec.key}" data-idx="${idx}" value="${esc(item.dates)}">
          <input class="full" placeholder="${sec.oPh}" data-efield="org" data-sec="${sec.key}" data-idx="${idx}" value="${esc(item.org)}">
          <textarea class="full" rows="2" placeholder="${sec.descPh}" data-efield="desc" data-sec="${sec.key}" data-idx="${idx}">${esc(item.desc)}</textarea>
        </div>
      </div>
    `).join("");

    return `<details class="acc-item" ${sec.key === "experience" ? "open" : ""}>
      <summary>${sec.label} (${items.length})</summary>
      <div class="acc-body">
        <div class="entry-list">${cardsHtml}</div>
        <button type="button" class="ghost btn-sm" data-add-entry="${sec.key}">+ Add ${sec.label}</button>
      </div>
    </details>`;
  }).join("");

  $("accordion-sections").innerHTML = contactHtml + summaryHtml + entrySectionsHtml + skillsHtml;
}

$("accordion-sections").addEventListener("input", e => {
  const id = e.target.id;
  if (id && id.startsWith("f-")) {
    const k = id.slice(2);
    editorData[k] = e.target.value;
    if (isGuest) saveGuestDraft();
    renderCanvas();
    return;
  }
  const ef = e.target.dataset.efield;
  if (ef) {
    const sec = e.target.dataset.sec;
    const idx = +e.target.dataset.idx;
    editorData._entries[sec][idx][ef] = e.target.value;
    syncFlatStrings();
    if (isGuest) saveGuestDraft();
    renderCanvas();
  }
});

$("accordion-sections").addEventListener("click", e => {
  const addSec = e.target.dataset.addEntry;
  if (addSec) {
    editorData._entries[addSec].push({ title: "", org: "", dates: "", desc: "" });
    syncFlatStrings();
    renderEditorForm();
    renderCanvas();
    return;
  }
  const delSec = e.target.dataset.delEntry;
  if (delSec) {
    editorData._entries[delSec].splice(+e.target.dataset.idx, 1);
    syncFlatStrings();
    renderEditorForm();
    renderCanvas();
    return;
  }
  const dir = e.target.dataset.move;
  if (dir) {
    const sec = e.target.dataset.sec;
    const idx = +e.target.dataset.idx;
    const arr = editorData._entries[sec];
    const swap = dir === "up" ? idx - 1 : idx + 1;
    if (swap >= 0 && swap < arr.length) {
      [arr[idx], arr[swap]] = [arr[swap], arr[idx]];
      syncFlatStrings();
      renderEditorForm();
      renderCanvas();
    }
  }
});

$("accordion-sections").addEventListener("dragstart", e => {
  const card = e.target.closest(".entry-card");
  if (!card) return;
  dragState = { sec: card.dataset.sec, idx: +card.dataset.idx };
  card.classList.add("dragging");
});
$("accordion-sections").addEventListener("dragend", e => {
  const card = e.target.closest(".entry-card");
  if (card) card.classList.remove("dragging");
  dragState = null;
});
$("accordion-sections").addEventListener("dragover", e => {
  if (dragState) e.preventDefault();
});
$("accordion-sections").addEventListener("drop", e => {
  const target = e.target.closest(".entry-card");
  if (!target || !dragState || target.dataset.sec !== dragState.sec) return;
  e.preventDefault();
  const arr = editorData._entries[dragState.sec];
  const toIdx = +target.dataset.idx;
  const [moved] = arr.splice(dragState.idx, 1);
  arr.splice(toIdx, 0, moved);
  syncFlatStrings();
  renderEditorForm();
  renderCanvas();
});

function renderCanvas() {
  const sheet = $("preview");
  applySheetClasses(sheet, editorData._style);
  sheet.innerHTML = renderResumeHTML(editorData);
  $("c-pagesize").value = editorData._style.page_size || "A4";
  $("s-pagesize").value = editorData._style.page_size || "A4";
  $("s-font").value = editorData._style.font || "sans";
  $("s-spacing").value = editorData._style.spacing || "normal";
  $("s-color").value = editorData._style.accent_color || "#0f3d42";

  const stage = $("canvas-stage");
  stage.style.transform = `scale(${zoomLevel})`;
  $("zoom-val").textContent = `${Math.round(zoomLevel * 100)}%`;

  const pageBreak = $("page-break-line");
  pageBreak.hidden = !$("c-pagebreak").checked;
  const pageMm = (editorData._style.page_size || "A4") === "Letter" ? 279.4 : 297;
  pageBreak.style.top = `${pageMm}mm`;
}

$("c-pagesize").onchange = e => {
  editorData._style.page_size = e.target.value;
  renderCanvas();
};
$("c-pagebreak").onchange = renderCanvas;
$("b-zoom-in").onclick = () => { zoomLevel = Math.min(1.4, +(zoomLevel + 0.1).toFixed(2)); renderCanvas(); };
$("b-zoom-out").onclick = () => { zoomLevel = Math.max(0.5, +(zoomLevel - 0.1).toFixed(2)); renderCanvas(); };
$("b-zoom-fit").onclick = () => { zoomLevel = 0.9; renderCanvas(); };

async function openResume(id) {
  const r = await api("/resumes/" + id);
  rid = id;
  $("title").value = r.title;
  editorData = normalizeResumeData(r.data);
  $("result").innerHTML = "";
  renderEditorForm();
  renderCanvas();
  showWorkspaceView("editor");
}

$("b-save").onclick = async () => {
  if (isGuest) {
    saveGuestDraft();
    showToast("Saved locally. Sign in to save to the cloud.");
    return;
  }
  syncFlatStrings();
  if (!rid) {
    const res = await api("/resumes", "POST", { title: $("title").value || "Untitled Resume", data: editorData });
    rid = res.id;
  } else {
    await api("/resumes/" + rid, "PUT", { title: $("title").value || "Untitled Resume", data: editorData });
  }
  $("b-save").textContent = "Saved";
  setTimeout(() => ($("b-save").textContent = "Save"), 1200);
  loadDashboard();
};

$("b-ed-back").onclick = () => showWorkspaceView("dashboard");

/* --- ATS Analyzer (Editor + Standalone ATS Screening Hub) --- */
const ATS_EMPTY_HTML = `<p class="sub">Run ATS screening to see your match score, matched skills, missing keywords, and optimization tips.</p>`;

function validateUploadFile(file) {
  if (!file) return "Choose a .pdf, .docx, .txt, or .md resume/CV file first.";
  const name = (file.name || "").toLowerCase();
  if (!/\.(pdf|docx|txt|md)$/.test(name)) {
    return `Unsupported format "${file.name}". Please upload a .pdf, .docx, .txt, or .md file.`;
  }
  if (file.size === 0) return `"${file.name}" appears to be empty (0 bytes).`;
  if (file.size > 5 * 1024 * 1024) return `"${file.name}" exceeds the 5 MB size limit.`;
  return "";
}

function clearATSFileAndScorecard() {
  if ($("ats-file")) $("ats-file").value = "";
  if ($("ats-file-label")) $("ats-file-label").textContent = "Choose file";
  if ($("ats-file-err")) $("ats-file-err").textContent = "";
  if ($("b-ats-clear-file")) $("b-ats-clear-file").hidden = true;
  if ($("ats-hub-result")) $("ats-hub-result").innerHTML = ATS_EMPTY_HTML;
}

function renderATSResult(r, targetEl, filename = "") {
  const chips = (a, c, icon) => a.map(x => `<span class="chip ${c}">${icon} ${esc(x)}</span>`).join("") || "<em>None</em>";
  const topBar = targetEl.id === "ats-hub-result"
    ? `<div class="scorecard-head">
        <span>${filename ? `📄 Screened file: <strong>${esc(filename)}</strong>` : "📋 ATS Scorecard"}</span>
        <button type="button" id="b-ats-clear-scorecard" class="ghost btn-sm danger" title="Clear file &amp; scorecard">✕ Clear</button>
      </div>`
    : "";
  targetEl.innerHTML = `${topBar}
    <div class="score"><b>${r.score}%</b><div class="bar"><i style="width:${r.score}%"></i></div></div>
    <p>Skill coverage ${r.coverage}% · Text similarity ${r.similarity}%</p>
    <h2>✓ Matched skills</h2>${chips(r.matched, "", "✓")}
    <h2>⚠ Missing skills</h2>${chips(r.missing, "miss", "✕")}
    <h2>💡 Suggestions</h2>${r.suggestions.map(s => `<p>• ${esc(s)}</p>`).join("")}`;
}

$("b-an").onclick = async () => {
  try {
    syncFlatStrings();
    const endpoint = (!isGuest && rid) ? `/resumes/${rid}/analyze` : "/analyze";
    const r = await api(endpoint, "POST", { data: editorData, job_title: $("jt").value, job_description: $("jd").value });
    renderATSResult(r, $("result"));
  } catch (e) {
    $("result").innerHTML = `<p class="err">${esc(e.message)}</p>`;
  }
};

$("ats-source").onchange = () => {
  const mode = $("ats-source").value;
  $("ats-upload-wrap").hidden = mode !== "upload";
  $("ats-paste-wrap").hidden = mode !== "paste";
};

$("ats-file").onchange = () => {
  const file = $("ats-file").files && $("ats-file").files[0];
  const errEl = $("ats-file-err");
  const lbl = $("ats-file-label");
  if (!file) {
    if (lbl) lbl.textContent = "Choose file";
    if (errEl) errEl.textContent = "";
    $("b-ats-clear-file").hidden = true;
    return;
  }
  const err = validateUploadFile(file);
  if (err) {
    if (errEl) errEl.textContent = err;
    if (lbl) lbl.textContent = "Choose file";
    $("ats-file").value = "";
    $("b-ats-clear-file").hidden = true;
    return;
  }
  if (errEl) errEl.textContent = "";
  if (lbl) lbl.textContent = file.name;
  $("b-ats-clear-file").hidden = false;
};
$("b-ats-clear-file").onclick = clearATSFileAndScorecard;
$("ats-hub-result").addEventListener("click", e => {
  if (e.target.closest("#b-ats-clear-scorecard")) clearATSFileAndScorecard();
});

$("b-ats-run").onclick = async () => {
  const out = $("ats-hub-result");
  try {
    const mode = $("ats-source").value;
    if (mode === "upload") {
      const file = $("ats-file").files && $("ats-file").files[0];
      const fileErr = validateUploadFile(file);
      if (fileErr) {
        if ($("ats-file-err")) $("ats-file-err").textContent = fileErr;
        throw new Error(fileErr);
      }
      const jd = $("ats-jd").value.trim();
      if (jd.length < 20) throw new Error("Paste the job description first (at least 20 characters).");
      const fd = new FormData();
      fd.append("file", file);
      fd.append("job_title", $("ats-jt").value);
      fd.append("job_description", jd);
      const resp = await fetch("/api/analyze-file", { method: "POST", body: fd });
      const j = await resp.json().catch(() => ({}));
      if (!resp.ok) throw new Error(j.error || "File screening failed.");
      renderATSResult(j, out, j.filename || file.name);
      return;
    }
    let payloadData;
    if (mode === "paste") {
      const raw = $("ats-raw-text").value.trim();
      if (raw.length < 20) throw new Error("Paste your resume or CV content first (at least 20 characters).");
      payloadData = { objective: raw, experience: raw, skills: raw };
    } else {
      syncFlatStrings();
      const hasContent = editorData.objective || editorData.experience || editorData.skills || editorData.projects;
      payloadData = hasContent ? editorData : ($("ats-doc-type").value === "cv" ? SAMPLE_CV : SAMPLE_RESUME);
    }
    const r = await api("/analyze", "POST", {
      data: payloadData,
      job_title: $("ats-jt").value,
      job_description: $("ats-jd").value
    });
    renderATSResult(r, out);
  } catch (e) {
    out.innerHTML = `<p class="err">${esc(e.message)}</p>`;
  }
};

/* --- Template & Style Drawer --- */
function renderStyleDrawer() {
  $("drawer-tpl-list").innerHTML = TEMPLATES.map(t => `
    <button type="button" class="drawer-tpl-btn ${editorData._style.template === t.id ? "on" : ""}" data-dtpl="${t.id}">
      <strong>${esc(t.name)}</strong><br><small>${esc(t.badge)}</small>
    </button>
  `).join("");
  document.querySelectorAll(".swatch").forEach(s => s.classList.toggle("on", s.dataset.color === editorData._style.accent_color));
}

$("b-open-style").onclick = () => { renderStyleDrawer(); $("style-drawer").hidden = false; };
$("b-close-style").onclick = () => { $("style-drawer").hidden = true; };
$("style-drawer").onclick = e => { if (e.target === $("style-drawer")) $("style-drawer").hidden = true; };

$("drawer-tpl-list").onclick = e => {
  const btn = e.target.closest("[data-dtpl]");
  if (!btn) return;
  const tpl = TEMPLATES.find(t => t.id === btn.dataset.dtpl);
  if (!tpl) return;
  editorData._style.template = tpl.id;
  renderStyleDrawer();
  renderCanvas();
};
$("swatch-row").onclick = e => {
  const sw = e.target.closest(".swatch");
  if (!sw) return;
  editorData._style.accent_color = sw.dataset.color;
  renderStyleDrawer();
  renderCanvas();
};
$("s-color").oninput = e => { editorData._style.accent_color = e.target.value; renderStyleDrawer(); renderCanvas(); };
$("s-font").onchange = e => { editorData._style.font = e.target.value; renderCanvas(); };
$("s-spacing").onchange = e => { editorData._style.spacing = e.target.value; renderCanvas(); };
$("s-pagesize").onchange = e => { editorData._style.page_size = e.target.value; renderCanvas(); };

/* --- Export & Share Modal --- */
let shareTargetId = null;
async function openShareModalFor(targetId) {
  shareTargetId = targetId;
  $("share-feedback").textContent = "";
  $("share-modal").hidden = false;
  if (isGuest || !shareTargetId) {
    $("share-toggle").disabled = true;
    $("share-status-lbl").textContent = "Sign in to enable public share links";
    $("share-url-row").hidden = true;
    return;
  }
  $("share-toggle").disabled = false;
  const s = await api(`/resumes/${shareTargetId}/share`);
  updateShareUI(s);
}

function updateShareUI(s) {
  $("share-toggle").checked = !!s.is_public;
  $("share-status-lbl").textContent = s.is_public ? "Public (anyone with the link can view)" : "Private (only you can view)";
  $("share-url-row").hidden = !s.is_public;
  if (s.share_url) $("share-url-input").value = s.share_url;
}

$("b-open-share").onclick = async () => {
  if (!isGuest) await $("b-save").onclick();
  await openShareModalFor(rid);
};
$("b-close-share").onclick = () => { $("share-modal").hidden = true; };
$("share-modal").onclick = e => { if (e.target === $("share-modal")) $("share-modal").hidden = true; };

$("b-pdf").onclick = async () => {
  if (isGuest) return window.print();
  if (shareTargetId === rid) await $("b-save").onclick();
  location.href = `/api/resumes/${shareTargetId}/pdf`;
};
$("b-print-browser").onclick = () => { $("share-modal").hidden = true; window.print(); };

$("share-toggle").onchange = async () => {
  if (!shareTargetId) return;
  const s = await api(`/resumes/${shareTargetId}/share`, "POST", { is_public: $("share-toggle").checked });
  updateShareUI(s);
  $("share-feedback").textContent = s.is_public ? "Public link enabled." : "Link set to private.";
  loadDashboard();
};
$("b-copy-share").onclick = async () => {
  await navigator.clipboard.writeText($("share-url-input").value).catch(() => {});
  $("share-feedback").textContent = "Share link copied to clipboard!";
};

/* --- Auth & Post-Login Landing / Workspace Flow (No Guest Mode) --- */
let currentResetToken = new URLSearchParams(location.search).get("reset_token") || "";
const shareTokenParam = new URLSearchParams(location.search).get("share") || "";

function setAuthFeedback(err = "", msg = "") {
  $("a-err").textContent = err;
  $("a-msg").textContent = msg;
}
function showAuthView(view) {
  $("auth-login-view").hidden = view !== "login";
  $("auth-signup-view").hidden = view !== "signup";
  if ($("auth-google-view")) $("auth-google-view").hidden = view !== "google";
  if ($("auth-2fa-view")) $("auth-2fa-view").hidden = view !== "2fa";
  $("auth-forgot-view").hidden = view !== "forgot";
  $("auth-reset-view").hidden = view !== "reset";
  if ($("reset-preview-box")) $("reset-preview-box").hidden = true;
  const card = $("auth-split-card");
  if (card) {
    const isSignup = view === "signup";
    card.classList.toggle("mode-signup", isSignup);
    card.classList.toggle("mode-signin", !isSignup);
    $("auth-blue-title").textContent = isSignup ? "HELLO, FRIEND" : view === "google" ? "GOOGLE SIGN-IN" : view === "2fa" ? "2FA SECURITY" : "WELCOME BACK";
    $("auth-blue-sub").textContent = isSignup
      ? "Create your account to build, customize, and save resumes & CVs anytime."
      : view === "google"
        ? "Verify your Google email and password to access your ResumeForge studio."
        : view === "2fa"
          ? "Enter your 6-digit Google Authenticator code to finish signing in."
          : "Sign in to access your saved resumes, templates, and ATS screening history.";
  }
  setAuthFeedback();
}
function clearResetUrl() {
  currentResetToken = "";
  if (location.search.includes("reset_token")) history.replaceState(null, "", location.pathname);
}
window.openAuth = () => {
  showTopScreen("auth");
  showAuthView("login");
  if (window._drawAuthLiquid) window._drawAuthLiquid();
};

async function enterLanding(name, welcomeMsg = "") {
  isGuest = false;
  currentUser = name;
  setAuthFeedback();
  showTopScreen("landing");
  const toastEl = $("bw-toast");
  if (toastEl) {
    if (welcomeMsg) {
      toastEl.textContent = welcomeMsg;
      toastEl.hidden = false;
      setTimeout(() => { toastEl.hidden = true; }, 5000);
    } else {
      toastEl.hidden = true;
    }
  }
  window.scrollTo(0, 0);
  const bot = $("toucan-bot");
  if (bot) {
    bot.classList.remove("is-quiet");
    bot.classList.remove("just-landed");
    void bot.offsetWidth;
    bot.classList.add("just-landed");
  }
  if (window._openTocoOnLogin) window._openTocoOnLogin(name);
}

async function enterWorkspace(view = "templates") {
  isGuest = false;
  showTopScreen("app");
  $("who").textContent = currentUser;
  $("b-out").hidden = false;
  renderTemplatesGallery("all");
  renderCVGallery();
  showWorkspaceView(view);
  await loadDashboard();
  if (view === "editor") {
    if (rid) await openResume(rid);
    else if (resumesCache.length) await openResume(resumesCache[0].id);
    else {
      editorData = normalizeResumeData(SAMPLE_RESUME);
      $("title").value = "My Resume";
      renderEditorForm();
      renderCanvas();
    }
  }
}

async function auth(path) {
  setAuthFeedback();
  const isReg = path === "/register";
  const payload = isReg
    ? { name: $("a-name").value, email: $("reg-email").value, password: $("reg-pass").value }
    : { name: "", email: $("a-email").value, password: $("a-pass").value };
  try {
    const j = await api(path, "POST", payload);
    if (j.requires_2fa) {
      if ($("tfa-login-sub")) $("tfa-login-sub").textContent = j.message || "Enter your 6-digit Google Authenticator code.";
      if ($("tfa-code")) $("tfa-code").value = "";
      showAuthView("2fa");
      setAuthFeedback("", j.message);
      return;
    }
    const msg = isReg
      ? `Account created successfully! Welcome, ${j.name}.`
      : `Logged in successfully! Welcome back, ${j.name}.`;
    await enterLanding(j.name, msg);
  } catch (e) { setAuthFeedback(e.message); }
}

document.querySelectorAll(".pw-toggle").forEach(btn => {
  btn.onclick = () => {
    const inp = $(btn.dataset.pwTarget);
    if (!inp) return;
    const isPw = inp.type === "password";
    inp.type = isPw ? "text" : "password";
    btn.textContent = isPw ? "Hide" : "Show";
  };
});

(function initAuthLiquidWave() {
  const card = $("auth-split-card");
  const canvas = $("auth-liquid-canvas");
  if (!card || !canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  let side = 0; // 0 = left (sign in), 1 = right (sign up)
  let targetSide = 0;
  let sweep = 0; // 0 = settled, >0 = sweeping across card
  let phase = 0;

  function drawSphere(cx, cy, r) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    const g = ctx.createRadialGradient(cx - r * 0.32, cy - r * 0.32, r * 0.08, cx, cy, r);
    g.addColorStop(0, "#93C5FD");
    g.addColorStop(0.45, "#1B3B6F");
    g.addColorStop(1, "#0E2144");
    ctx.fillStyle = g;
    ctx.shadowColor = "rgba(10, 20, 48, 0.42)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    ctx.fill();
    ctx.restore();
  }

  function renderFrame() {
    const w = canvas.width = card.clientWidth || 860;
    const h = canvas.height = card.clientHeight || 510;
    ctx.clearRect(0, 0, w, h);

    const rows = 44;
    const rowH = h / rows;
    const grad = ctx.createLinearGradient(0, 0, w * 0.65, h);
    grad.addColorStop(0, "#275299");
    grad.addColorStop(0.55, "#1B3B6F");
    grad.addColorStop(1, "#10254A");

    ctx.fillStyle = grad;
    ctx.beginPath();

    const isRight = side === 1;
    if (!isRight) {
      ctx.moveTo(0, 0);
      for (let i = 0; i <= rows; i++) {
        const y = i * rowH;
        const norm = Math.sin(phase + i * 0.13) * 0.5 + 0.5;
        const baseEdge = w * (0.44 + sweep * 0.68);
        const bow = Math.sin((i / rows) * Math.PI) * 28;
        const x = Math.min(w + 20, baseEdge + bow + (norm - 0.5) * (24 + sweep * 45));
        ctx.lineTo(x, y);
      }
      ctx.lineTo(0, h);
    } else {
      ctx.moveTo(w, 0);
      for (let i = 0; i <= rows; i++) {
        const y = i * rowH;
        const norm = Math.sin(phase + i * 0.13) * 0.5 + 0.5;
        const baseEdge = w * (0.58 - sweep * 0.68);
        const bow = Math.sin((i / rows) * Math.PI) * 28;
        const x = Math.max(-20, baseEdge - bow - (norm - 0.5) * (24 + sweep * 45));
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
    }
    ctx.closePath();
    ctx.fill();

    // Soft translucent highlight arc + 3D shaded Orbis spheres
    ctx.save();
    ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.beginPath();
    ctx.arc(isRight ? w * 0.85 : w * 0.15, h * 0.18, 120, 0, Math.PI * 2);
    ctx.fill();
    if (!isRight) {
      drawSphere(w * 0.25, h * 0.72, 54);
      drawSphere(w * 0.06, h * 0.94, 48);
    } else {
      drawSphere(w * 0.76, h * 0.72, 54);
      drawSphere(w * 0.94, h * 0.94, 48);
    }
    ctx.restore();
  }

  function animate() {
    if (!$("auth").hidden && card.clientWidth > 0) {
      phase += 0.035;
      if (side !== targetSide) {
        sweep = Math.min(1, sweep + 0.09);
        if (sweep >= 1) {
          side = targetSide;
        }
      } else if (sweep > 0) {
        sweep = Math.max(0, sweep - 0.09);
      }
      renderFrame();
    }
    requestAnimationFrame(animate);
  }

  window._drawAuthLiquid = renderFrame;
  window._switchAuthLiquid = nextView => {
    const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    targetSide = nextView === "signup" ? 1 : 0;
    if (reduced) {
      side = targetSide;
      sweep = 0;
      showAuthView(nextView);
      renderFrame();
      return;
    }
    card.classList.add("is-transitioning");
    setTimeout(() => {
      showAuthView(nextView);
      card.classList.remove("is-transitioning");
    }, 240);
  };

  requestAnimationFrame(animate);
})();

$("l-to-signup").onclick = e => { e.preventDefault(); window._switchAuthLiquid("signup"); };
$("l-to-signin").onclick = e => { e.preventDefault(); window._switchAuthLiquid("login"); };

$("b-login").onclick = () => auth("/login");
$("b-reg").onclick = () => auth("/register");
$("b-out").onclick = async () => { await api("/logout", "POST"); location.href = "/"; };
if ($("b-land-logout")) $("b-land-logout").onclick = async e => { e.preventDefault(); await api("/logout", "POST"); location.href = "/"; };
$("b-land-start").onclick = () => enterWorkspace("templates");
$("b-hero-start").onclick = () => enterWorkspace("editor");
if ($("b-hero-ats")) $("b-hero-ats").onclick = () => enterWorkspace("ats");
if ($("b-bw-card-go")) $("b-bw-card-go").onclick = () => enterWorkspace("editor");
if ($("b-bw-home")) $("b-bw-home").onclick = e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); };
$("b-brand-home").onclick = e => { e.preventDefault(); showTopScreen("landing"); };

document.addEventListener("click", e => {
  const goEl = e.target.closest("[data-go]");
  if (goEl) {
    e.preventDefault();
    const dd = $("bw-dropdown");
    if (dd) dd.hidden = true;
    enterWorkspace(goEl.dataset.go);
    return;
  }
  const exitBtn = e.target.closest("[data-exit]");
  if (!exitBtn) return;
  const target = exitBtn.dataset.exit;
  if (target === "landing") showTopScreen("landing");
  else if (target === "templates") showWorkspaceView("templates");
});

document.querySelectorAll(".nav-tab").forEach(tab => {
  tab.onclick = () => {
    const v = tab.dataset.nav;
    if (v === "editor") {
      if (!rid && !isGuest && resumesCache.length) return openResume(resumesCache[0].id);
      if (!$("accordion-sections").innerHTML.trim()) {
        editorData = normalizeResumeData(SAMPLE_RESUME);
        $("title").value = $("title").value || "My Resume";
        renderEditorForm();
        renderCanvas();
      }
    }
    if (v === "cv") renderCVGallery();
    if (v === "dashboard") loadDashboard();
    showWorkspaceView(v);
  };
});

$("l-forgot").onclick = e => { e.preventDefault(); $("f-email").value = $("a-email").value.trim(); showAuthView("forgot"); };
if ($("l-signup-forgot")) $("l-signup-forgot").onclick = e => { e.preventDefault(); $("f-email").value = $("reg-email").value.trim(); window._switchAuthLiquid("forgot"); };
if ($("l-google-forgot")) $("l-google-forgot").onclick = e => { e.preventDefault(); $("f-email").value = $("g-email").value.trim(); showAuthView("forgot"); };
if ($("b-google-open")) $("b-google-open").onclick = () => { $("g-email").value = $("a-email").value.trim(); showAuthView("google"); };
if ($("b-google-open-signup")) $("b-google-open-signup").onclick = () => { $("g-email").value = $("reg-email").value.trim(); window._switchAuthLiquid("google"); };
if ($("b-google-back")) $("b-google-back").onclick = e => { e.preventDefault(); showAuthView("login"); };
if ($("b-2fa-back")) $("b-2fa-back").onclick = e => { e.preventDefault(); showAuthView("login"); };
if ($("b-google-submit")) {
  $("b-google-submit").onclick = async () => {
    setAuthFeedback();
    try {
      const j = await api("/google-login", "POST", { email: $("g-email").value, password: $("g-pass").value });
      if (j.requires_2fa) {
        if ($("tfa-login-sub")) $("tfa-login-sub").textContent = j.message || "Enter your 6-digit Google Authenticator code.";
        if ($("tfa-code")) $("tfa-code").value = "";
        showAuthView("2fa");
        setAuthFeedback("", j.message);
        return;
      }
      await enterLanding(j.name, `Signed in with Google! Welcome, ${j.name}.`);
    } catch (e) { setAuthFeedback(e.message); }
  };
}
if ($("b-2fa-verify")) {
  $("b-2fa-verify").onclick = async () => {
    setAuthFeedback();
    try {
      const j = await api("/login/2fa", "POST", { code: $("tfa-code").value });
      await enterLanding(j.name, `2FA verified! Welcome back, ${j.name}.`);
    } catch (e) { setAuthFeedback(e.message); }
  };
}
$("b-back-login").onclick = e => { if (e) e.preventDefault(); clearResetUrl(); showAuthView("login"); };
$("b-reset-cancel").onclick = e => { if (e) e.preventDefault(); clearResetUrl(); showAuthView("login"); };
$("b-forgot").onclick = async () => {
  setAuthFeedback();
  const box = $("reset-preview-box");
  if (box) box.hidden = true;
  try {
    const j = await api("/forgot-password", "POST", { email: $("f-email").value });
    setAuthFeedback("", j.message);
    if (j.reset_url && box) {
      box.innerHTML = `<strong>Reset Link Ready:</strong><br><a href="${esc(j.reset_url)}">Open Password Reset Page →</a>`;
      box.hidden = false;
    }
  } catch (e) { setAuthFeedback(e.message); }
};

/* --- Google Authenticator (2FA) Settings Modal --- */
async function openTwoFAModal() {
  const modal = $("twofa-modal");
  if (!modal) return;
  $("twofa-msg").textContent = "";
  $("twofa-err").textContent = "";
  $("twofa-setup-details").hidden = true;
  modal.hidden = false;
  try {
    const st = await api("/2fa/status");
    $("twofa-enable-box").hidden = !!st.enabled;
    $("twofa-disable-box").hidden = !st.enabled;
    $("twofa-status-text").textContent = st.enabled
      ? `Google Authenticator is protecting ${st.email}.`
      : `Add 6-digit Google Authenticator verification for ${st.email}.`;
  } catch (e) {
    $("twofa-err").textContent = e.message;
  }
}
if ($("b-open-2fa")) $("b-open-2fa").onclick = openTwoFAModal;
if ($("b-land-2fa")) $("b-land-2fa").onclick = openTwoFAModal;
if ($("b-close-2fa")) $("b-close-2fa").onclick = () => { $("twofa-modal").hidden = true; };
if ($("twofa-modal")) $("twofa-modal").onclick = e => { if (e.target === $("twofa-modal")) $("twofa-modal").hidden = true; };
if ($("b-twofa-start")) {
  $("b-twofa-start").onclick = async () => {
    $("twofa-err").textContent = "";
    $("twofa-msg").textContent = "";
    try {
      const r = await api("/2fa/setup", "POST");
      $("twofa-qr-wrap").innerHTML = r.qr_svg || "";
      $("twofa-secret-code").textContent = r.secret;
      $("twofa-setup-code").value = "";
      $("twofa-setup-details").hidden = false;
    } catch (e) { $("twofa-err").textContent = e.message; }
  };
}
if ($("b-twofa-confirm")) {
  $("b-twofa-confirm").onclick = async () => {
    $("twofa-err").textContent = "";
    $("twofa-msg").textContent = "";
    try {
      const r = await api("/2fa/enable", "POST", { code: $("twofa-setup-code").value });
      $("twofa-msg").textContent = r.message;
      await openTwoFAModal();
      $("twofa-msg").textContent = r.message;
    } catch (e) { $("twofa-err").textContent = e.message; }
  };
}
if ($("b-twofa-disable")) {
  $("b-twofa-disable").onclick = async () => {
    $("twofa-err").textContent = "";
    $("twofa-msg").textContent = "";
    const val = $("twofa-disable-pw").value.trim();
    const payload = /^\d{6}$/.test(val) ? { code: val } : { password: val };
    try {
      const r = await api("/2fa/disable", "POST", payload);
      $("twofa-disable-pw").value = "";
      await openTwoFAModal();
      $("twofa-msg").textContent = r.message;
    } catch (e) { $("twofa-err").textContent = e.message; }
  };
}
$("b-reset").onclick = async () => {
  setAuthFeedback();
  const pw = $("r-pass").value;
  if (pw !== $("r-pass2").value) return setAuthFeedback("Passwords do not match.");
  try {
    const j = await api("/reset-password", "POST", { token: currentResetToken, password: pw });
    $("r-pass").value = ""; $("r-pass2").value = ""; $("a-pass").value = "";
    clearResetUrl(); showAuthView("login"); setAuthFeedback("", j.message);
  } catch (e) { setAuthFeedback(e.message); }
};

$("b-pub-print").onclick = () => window.print();
$("b-pub-home").onclick = () => { location.href = "/"; };

function initBitwipLanding() {
  const reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const progressBar = $("scroll-progress");
  const nav = $("bw-nav");

  const heroTrack = $("bw-hero-track");
  const heroExpand = $("bw-hero-expand");
  const heroInner = document.querySelector(".bw-hero-inner");
  const manifesto = $("bw-manifesto");

  const appNav = $("app-header");
  const updateScroll = () => {
    const landingVisible = !$("landing").hidden;
    const appVisible = !$("app").hidden;
    if (progressBar) {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = landingVisible ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    }
    if (nav && landingVisible) {
      nav.classList.toggle("is-pill", window.scrollY > 60);
    }
    if (appNav && appVisible) {
      appNav.classList.toggle("is-pill", window.scrollY > 40);
    }
    if (!reduced && landingVisible && heroTrack && heroExpand && heroInner && manifesto) {
      const span = Math.max(1, heroTrack.offsetHeight - window.innerHeight);
      const p = Math.min(1, Math.max(0, window.scrollY / span));
      const scale = 1 + p * 12.5;
      const rot = 4 * (1 - Math.min(1, p * 2.2));
      heroExpand.style.opacity = p > 0.02 ? Math.min(1, p * 3) : 0;
      heroExpand.style.transform = `translate(-50%, -50%) scale(${scale.toFixed(2)}) rotate(${rot.toFixed(2)}deg)`;
      const heroFade = Math.max(0, 1 - p * 3.2);
      heroInner.style.opacity = heroFade;
      heroInner.style.transform = `translateY(${(-p * 60).toFixed(1)}px)`;
      heroInner.style.pointerEvents = heroFade < 0.15 ? "none" : "auto";
      const manOpacity = p > 0.25 ? Math.min(1, (p - 0.25) * 2.6) : 0;
      manifesto.style.opacity = manOpacity;
      manifesto.style.transform = `translateY(${((1 - manOpacity) * 28).toFixed(1)}px)`;
    }
  };
  window.addEventListener("scroll", updateScroll, { passive: true });
  updateScroll();

  // Bitwip dropdown menus
  const DROPDOWNS = {
    templates: {
      lead: "Corporate, modern, two-column, and ATS-friendly resume layouts ready to customize and export.",
      go: "templates",
      allLabel: "View all resume templates →",
      items: [
        { title: "Executive Classic", sub: "Corporate top-bar header with crisp dividers", go: "templates" },
        { title: "Modern Banner", sub: "Full-bleed header banner with skill pills", go: "templates" },
        { title: "Creative Two-Column", sub: "Sidebar layout for skills and highlights", go: "templates" }
      ]
    },
    cv: {
      lead: "Comprehensive Curriculum Vitae (CV) templates tailored for academic, research, and executive careers.",
      go: "cv",
      allLabel: "View all CV templates →",
      items: [
        { title: "Academic CV", sub: "Double-ruled header for research & teaching", go: "cv" },
        { title: "Executive CV", sub: "Bold accent bar for leadership history", go: "cv" },
        { title: "Research & Technical CV", sub: "Two-column layout for publications & grants", go: "cv" }
      ]
    }
  };

  const dd = $("bw-dropdown");
  const bwSlider = $("bw-nav-slider");
  const bwLinksWrap = $("bw-nav-links");
  const moveBwSlider = el => {
    if (!bwSlider || !el || el.offsetWidth === 0) return;
    const item = el.closest(".bw-nav-item") || el;
    bwSlider.style.width = `${item.offsetWidth}px`;
    bwSlider.style.transform = `translate3d(${item.offsetLeft}px, -50%, 0)`;
    bwSlider.style.opacity = "1";
  };
  if (bwLinksWrap && bwSlider) {
    bwLinksWrap.querySelectorAll(".bw-link").forEach(lnk => {
      lnk.addEventListener("mouseenter", () => moveBwSlider(lnk));
      lnk.addEventListener("focus", () => moveBwSlider(lnk));
    });
    bwLinksWrap.addEventListener("mouseleave", () => {
      const openBtn = bwLinksWrap.querySelector("[aria-expanded='true']");
      if (openBtn) moveBwSlider(openBtn);
      else bwSlider.style.opacity = "0";
    });
  }
  const closeDropdown = () => {
    if (dd) dd.hidden = true;
    document.querySelectorAll("[data-bw-drop]").forEach(b => b.setAttribute("aria-expanded", "false"));
    if (bwSlider) bwSlider.style.opacity = "0";
  };
  document.querySelectorAll("[data-bw-drop]").forEach(btn => {
    btn.onclick = e => {
      e.stopPropagation();
      const key = btn.dataset.bwDrop;
      const isOpen = !dd.hidden && dd.dataset.active === key;
      closeDropdown();
      if (isOpen) return;
      const cfg = DROPDOWNS[key];
      dd.dataset.active = key;
      $("bw-sub-lead").textContent = cfg.lead;
      $("bw-sub-all").textContent = cfg.allLabel;
      $("bw-sub-all").dataset.go = cfg.go;
      $("bw-sub-items").innerHTML = cfg.items.map(it =>
        `<a href="#" class="bw-sub-item" data-go="${it.go}"><strong>${esc(it.title)}</strong><span>${esc(it.sub)}</span></a>`
      ).join("");
      btn.setAttribute("aria-expanded", "true");
      dd.hidden = false;
    };
  });
  document.addEventListener("click", e => {
    if (dd && !dd.hidden && !e.target.closest("#bw-nav")) closeDropdown();
  });

  // Cursor-tracking radial fill on .bw-btn
  document.querySelectorAll(".bw-btn").forEach(btn => {
    btn.addEventListener("mousemove", e => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty("--bx", `${e.clientX - r.left}px`);
      btn.style.setProperty("--by", `${e.clientY - r.top}px`);
    });
  });

  // 3D parallax tilt on .bw-stage + reactive center card stack & showreel cycling
  const stage = $("bw-stage");
  const hero = document.querySelector(".bw-hero");
  const cardStack = $("b-bw-card-go");
  const plates = cardStack ? Array.from(cardStack.querySelectorAll(".bw-plate")) : [];
  const basePlates = [
    { x: -12, y: 9, r: -9 },
    { x: -6, y: 4, r: -4 },
    { x: 9, y: -4, r: 8 },
    { x: 13, y: 7, r: 14 }
  ];
  if (stage && hero && !reduced) {
    hero.addEventListener("mousemove", e => {
      const r = hero.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      stage.style.transform = `perspective(1600px) rotateX(${(-ny * 5).toFixed(2)}deg) rotateY(${(nx * 6).toFixed(2)}deg)`;
      plates.forEach((pl, idx) => {
        const d = parseFloat(pl.dataset.depth || "1") * 18;
        const b = basePlates[idx] || { x: 0, y: 0, r: 0 };
        pl.style.transform = `translate3d(${(b.x + nx * d).toFixed(1)}px, ${(b.y + ny * d).toFixed(1)}px, 0) rotate(${(b.r + nx * 8).toFixed(1)}deg)`;
      });
    });
    hero.addEventListener("mouseleave", () => {
      stage.style.transform = "";
      plates.forEach(pl => { pl.style.transform = ""; });
    });
  }

  // Showreel slide cycling on center card stack
  const slides = Array.from(document.querySelectorAll(".bw-showcard-slide"));
  if (slides.length > 1 && !reduced) {
    let slideIdx = 0;
    setInterval(() => {
      if ($("landing").hidden) return;
      slides[slideIdx].classList.remove("on");
      slideIdx = (slideIdx + 1) % slides.length;
      slides[slideIdx].classList.add("on");
    }, 2400);
  }

  // Scroll-reveal choreography
  document.querySelectorAll("#land-tpl-grid .tpl-card").forEach((card, i) => {
    card.classList.add("reveal");
    card.style.setProperty("--delay", `${i * 75}ms`);
  });
  const reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduced) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("in-view");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -30px 0px" });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add("in-view"));
  }
}

function initToucanBot() {
  const toggleBtn = $("b-toucan-toggle");
  const closeBtn = $("b-toucan-close");
  const expandBtn = $("b-toucan-expand");
  const resetBtn = $("b-toucan-reset");
  const panel = $("toucan-panel");
  const msgsEl = $("toucan-messages");
  const form = $("toucan-form");
  const input = $("toucan-input");
  const fileInput = $("toucan-file-input");
  const sendBtn = $("b-toucan-send");
  if (!toggleBtn || !panel || !msgsEl) return;

  let greeted = false;
  let isThinking = false;
  let lastUploadAudit = null;
  const setBusy = busy => {
    isThinking = busy;
    if (sendBtn) sendBtn.disabled = busy;
  };

  const addMsg = (html, who = "bot", extraClass = "") => {
    const div = document.createElement("div");
    div.className = `toco-msg ${who}${extraClass ? " " + extraClass : ""}`;
    div.innerHTML = html;
    msgsEl.appendChild(div);
    msgsEl.scrollTop = msgsEl.scrollHeight;
    return div;
  };

  const replyLikeChatGPT = (html, extraClass = "") => {
    if (isThinking) return;
    setBusy(true);
    const thinking = addMsg(
      `<span class="toco-thinking" aria-label="Toco is thinking"><span class="toco-dot"></span><span class="toco-dot"></span><span class="toco-dot"></span><span>Toco is thinking…</span></span>`,
      "bot"
    );
    setTimeout(() => {
      thinking.remove();
      const msgDiv = addMsg(
        `<div class="toco-msg-meta"><span>Toco Studio AI</span><button type="button" class="toco-copy-btn" hidden>Copy</button></div><div class="toco-msg-body"></div>`,
        "bot",
        extraClass
      );
      const bodyEl = msgDiv.querySelector(".toco-msg-body");
      const copyBtn = msgDiv.querySelector(".toco-copy-btn");
      const tokens = html.match(/<(?:ul|ol)\b[^>]*>[\s\S]*?<\/(?:ul|ol)>|<div\b[^>]*>[\s\S]*?<\/div>|<[^>]+>|[^<\s]+\s*/gi) || [html];
      let idx = 0;
      const step = () => {
        if (idx >= tokens.length) {
          setBusy(false);
          if (copyBtn) copyBtn.hidden = false;
          if (input) input.focus();
          return;
        }
        bodyEl.innerHTML += tokens[idx++];
        msgsEl.scrollTop = msgsEl.scrollHeight;
        setTimeout(step, 26);
      };
      step();
    }, 520);
  };

  const greet = (userName = currentUser) => {
    const who = userName ? `, <strong>${esc(userName)}</strong>` : "";
    replyLikeChatGPT(
      `Welcome${who}! I'm <strong>Toco</strong> 🦜, perched right here on my branch to help! ` +
      `I can <strong>create a new resume</strong> from your details using any template, review your draft politely, or check uploaded files for errors.`
    );
  };

  const openPanel = (userName = "") => {
    panel.hidden = false;
    toggleBtn.setAttribute("aria-expanded", "true");
    if (!greeted) {
      greeted = true;
      greet(userName);
    }
  };

  const closePanel = () => {
    panel.classList.remove("is-expanded");
    if (expandBtn) {
      expandBtn.textContent = "⤢";
      expandBtn.title = "Full-screen view";
    }
    panel.hidden = true;
    toggleBtn.setAttribute("aria-expanded", "false");
  };

  window._openTocoOnLogin = userName => {
    if ($("landing").hidden) return;
    openPanel(userName);
  };

  toggleBtn.onclick = () => (panel.hidden ? openPanel() : closePanel());
  if (closeBtn) closeBtn.onclick = closePanel;
  if (resetBtn) {
    resetBtn.onclick = () => {
      if (isThinking) return;
      msgsEl.innerHTML = "";
      greeted = true;
      greet();
    };
  }
  if (expandBtn) {
    expandBtn.onclick = () => {
      const expanded = panel.classList.toggle("is-expanded");
      expandBtn.textContent = expanded ? "⤡" : "⤢";
      expandBtn.title = expanded ? "Restore window" : "Full-screen view";
    };
  }
  document.addEventListener("keydown", e => {
    if (e.key === "Escape" && !panel.hidden) {
      if (panel.classList.contains("is-expanded")) expandBtn && expandBtn.click();
      else closePanel();
    }
  });

  const reviewResumePolite = () => {
    syncFlatStrings();
    const d = editorData;
    const hasAny = Boolean((d.name || d.objective || d.experience || d.skills || d.projects).trim());
    if (!hasAny) {
      replyLikeChatGPT(
        `It looks like you haven't opened a resume in the editor yet—no worries at all! ` +
        `Pick any template from <strong>Templates</strong> or <strong>Curriculum Vitae</strong>, and I'll happily read through your draft and share gentle ideas on what to add or trim.`
      );
      return;
    }
    const adds = [];
    const trims = [];
    const praise = [];

    if ((d.objective || "").trim().split(/\s+/).filter(Boolean).length >= 12) {
      praise.push("Your summary gives a clear, confident introduction.");
    } else {
      adds.push("Consider adding a crisp 2-sentence <strong>Summary</strong> naming your target role and top strength.");
    }
    if ((d.skills || "").split(",").filter(x => x.trim()).length >= 5) {
      praise.push("You have a strong, scannable set of skills listed.");
    } else {
      adds.push("Try adding <strong>5–8 core skills</strong> (comma-separated) so ATS scanners recognize your expertise.");
    }
    if (!/\d/.test(`${d.experience || ""} ${d.projects || ""}`)) {
      adds.push("Adding 1–2 measurable numbers (like <em>\"improved speed by 25%\"</em> or <em>\"served 500+ users\"</em>) helps your achievements stand out.");
    } else {
      praise.push("Great job including measurable results and impact!");
    }
    if (!(d.projects || "").trim()) {
      adds.push("Adding at least <strong>1 project</strong> is a wonderful way to demonstrate hands-on skills.");
    }
    if ((d.objective || "").length > 360) {
      trims.push("Your summary is a little long—trimming it to 2–3 crisp lines makes it effortless for busy recruiters to scan.");
    }
    if (/references available|curriculum vitae|resume/i.test(d.objective || "")) {
      trims.push("You can safely remove phrases like <em>\"References available upon request\"</em> to save room for your achievements.");
    }
    if (!trims.length) {
      trims.push("Your overall length looks well-balanced! Just watch for any repeated words or older school hobbies you no longer need.");
    }

    let html = `Here is a warm check-up on your resume 🌟:`;
    if (praise.length) html += `<br><strong>What's working well:</strong><ul>${praise.map(p => `<li>${p}</li>`).join("")}</ul>`;
    if (adds.length) html += `<strong>Helpful things to add:</strong><ul>${adds.map(a => `<li>${a}</li>`).join("")}</ul>`;
    html += `<strong>Gentle things you could trim:</strong><ul>${trims.map(t => `<li>${t}</li>`).join("")}</ul>`;
    replyLikeChatGPT(html);
  };

  const draftSummary = (topic = "") => {
    syncFlatStrings();
    const skills = (editorData.skills || "").split(",").map(s => s.trim()).filter(Boolean).slice(0, 4).join(", ") || "problem-solving, modern tools, and cross-functional teamwork";
    let role = "Software & Product Specialist";
    if (/data|ml|ai|analyst/.test(topic)) role = "Data & AI Specialist";
    else if (/design|ui|ux/.test(topic)) role = "Product & UI/UX Designer";
    else if (/frontend|react|web/.test(topic)) role = "Frontend Engineer";
    else if (/backend|api|python|java/.test(topic)) role = "Backend Engineer";
    else if (/intern|fresher|student/.test(topic)) role = "Motivated Computer Science Graduate";

    replyLikeChatGPT(
      `Here is a polished, ATS-friendly Summary draft you can copy &amp; customize:<br><br>` +
      `<em>"${role} with hands-on experience in ${esc(skills)}. Proven track record of delivering reliable solutions, improving workflows, and collaborating with teams to achieve measurable results."</em>`
    );
  };

  const suggestModels = (topic = "") => {
    const picks = [
      { id: "wps-executive", label: "Executive Classic" },
      { id: "kickresume-modern", label: "Modern Banner" },
      { id: "canva-twocol", label: "Creative Two-Column" },
      { id: "ats-classic", label: "ATS Standard" },
      { id: "cv-academic", label: "Academic CV" }
    ];
    let beyond = `<li><strong>Hybrid / Career-Change Format:</strong> Leads with transferable skills before chronological history.</li>` +
      `<li><strong>One-Page Functional Resume:</strong> Ideal for freshers or freelancers highlighting projects first.</li>` +
      `<li><strong>LaTeX / Europass Academic CV:</strong> Great for international research, grants, and PhD applications.</li>`;
    if (/fresher|intern|student|entry/.test(topic)) {
      beyond = `<li><strong>Project-First Student Resume:</strong> Put Education &amp; Projects right under your Summary.</li>` + beyond;
    } else if (/senior|lead|manager|exec/.test(topic)) {
      beyond = `<li><strong>Executive Impact Brief:</strong> 2-page format with a top KPI summary box.</li>` + beyond;
    }
    replyLikeChatGPT(
      `Here are built-in ResumeForge models you can apply right away:` +
      `<div class="toco-tpl-actions">${picks.map(p => `<button type="button" class="toco-tpl-btn" data-toco-tpl="${p.id}">${esc(p.label)}</button>`).join("")}</div>` +
      `<br><strong>Beyond built-in templates (based on your goals):</strong><ul>${beyond}</ul>`
    );
  };

  const giveTips = () => {
    replyLikeChatGPT(
      `Here are a few kind, high-impact tips ✨:<ul>` +
      `<li><strong>Add:</strong> Action verbs (<em>Built, Designed, Led</em>), measurable outcomes, and role-specific skills.</li>` +
      `<li><strong>Remove:</strong> Full street addresses, unrelated old jobs, or generic filler phrases.</li>` +
      `<li><strong>Keep it concise:</strong> 1 page for most resumes, 2+ pages for Academic CVs.</li></ul>`
    );
  };

  const openResumeCreatorCard = (prefill = {}) => {
    const tplOptions = TEMPLATES.map(t => `<option value="${t.id}" ${prefill.template === t.id ? "selected" : ""}>${esc(t.name)} (${esc(t.badge)})</option>`).join("");
    replyLikeChatGPT(
      `Let's build your resume right now! Fill in your details below, pick a template, and I'll create &amp; open it in the Editor:` +
      `<div class="toco-builder-form">` +
      `<input class="tb-name" placeholder="Your Full Name" value="${esc(prefill.name || currentUser || "")}">` +
      `<input class="tb-email" type="email" placeholder="Email Address" value="${esc(prefill.email || "")}">` +
      `<input class="tb-role" placeholder="Target Role / Title (e.g. Python Developer)" value="${esc(prefill.role || "")}">` +
      `<input class="tb-skills" placeholder="Skills (comma-separated, e.g. Python, Flask, SQL)" value="${esc(prefill.skills || "")}">` +
      `<textarea class="tb-exp" rows="2" placeholder="Experience or Project highlight (e.g. Built REST API at Acme | 2024)">${esc(prefill.exp || "")}</textarea>` +
      `<input class="tb-edu" placeholder="Education (e.g. B.S. Computer Science | State Univ | 2024)" value="${esc(prefill.edu || "")}">` +
      `<select class="tb-tpl">${tplOptions}</select>` +
      `<button type="button" class="tb-submit btn-sm">✨ Create &amp; Open Resume</button>` +
      `</div>`
    );
  };

  panel.addEventListener("click", async e => {
    const tbBtn = e.target.closest(".tb-submit");
    if (tbBtn) {
      const box = tbBtn.closest(".toco-builder-form");
      if (!box) return;
      const name = box.querySelector(".tb-name").value.trim() || currentUser || "Your Name";
      const email = box.querySelector(".tb-email").value.trim();
      const role = box.querySelector(".tb-role").value.trim() || "Professional";
      const skills = box.querySelector(".tb-skills").value.trim();
      const exp = box.querySelector(".tb-exp").value.trim();
      const edu = box.querySelector(".tb-edu").value.trim();
      const tplId = box.querySelector(".tb-tpl").value;
      const tpl = TEMPLATES.find(t => t.id === tplId) || TEMPLATES[0];
      const docLabel = tpl.kind === "cv" ? "CV" : "Resume";
      const data = normalizeResumeData({
        name,
        email,
        objective: `${role} skilled in ${skills || "delivering impactful results and modern workflows"}.`,
        skills,
        experience: exp,
        education: edu,
        projects: exp ? "" : `${role} Portfolio Project | Built with ${skills || "modern tools"}`
      });
      data._style = { template: tpl.id, accent_color: tpl.accent, font: tpl.font, spacing: "normal", page_size: "A4" };
      tbBtn.disabled = true;
      tbBtn.textContent = "Creating...";
      try {
        const res = await api("/resumes", "POST", { title: `${name} - ${role} (${tpl.name})`, data });
        await enterWorkspace("editor");
        await openResume(res.id);
        closePanel();
        showToast(`Toco created your ${docLabel.toLowerCase()} with ${tpl.name}!`);
      } catch (err) {
        tbBtn.disabled = false;
        tbBtn.textContent = "✨ Create & Open Resume";
        replyLikeChatGPT(`<strong>Could not create resume:</strong> ${esc(err.message)}`, "toco-err");
      }
      return;
    }
    const copyBtn = e.target.closest(".toco-copy-btn");
    if (copyBtn) {
      const bodyEl = copyBtn.closest(".toco-msg")?.querySelector(".toco-msg-body");
      if (bodyEl) {
        await navigator.clipboard.writeText(bodyEl.innerText.trim()).catch(() => {});
        copyBtn.textContent = "Copied!";
        setTimeout(() => { copyBtn.textContent = "Copy"; }, 1400);
      }
      return;
    }
    const chip = e.target.closest("[data-toco]");
    if (chip) {
      if (isThinking) return;
      const act = chip.dataset.toco;
      addMsg(esc(chip.textContent.trim()), "user");
      if (act === "create") openResumeCreatorCard();
      else if (act === "review") reviewResumePolite();
      else if (act === "models") suggestModels();
      else if (act === "summary") draftSummary();
      else if (act === "tips") giveTips();
      return;
    }
    const tplBtn = e.target.closest("[data-toco-tpl]");
    if (tplBtn) {
      const tpl = TEMPLATES.find(t => t.id === tplBtn.dataset.tocoTpl);
      if (!tpl) return;
      if (!$("app").hidden && !$("view-editor").hidden) {
        editorData._style.template = tpl.id;
        editorData._style.accent_color = tpl.accent;
        editorData._style.font = tpl.font;
        renderCanvas();
        replyLikeChatGPT(`Applied <strong>${esc(tpl.name)}</strong> to your live canvas! You look great in this layout 🦜.`);
      } else if (!$("auth").hidden) {
        replyLikeChatGPT(`Please sign in first, and I'll open <strong>${esc(tpl.name)}</strong> right away for you!`);
      } else {
        await startWithTemplate(tpl);
        replyLikeChatGPT(`Opened <strong>${esc(tpl.name)}</strong> in the editor for you!`);
      }
    }
  });

  if (fileInput) {
    fileInput.onchange = async () => {
      const file = fileInput.files && fileInput.files[0];
      fileInput.value = "";
      if (!file || isThinking) return;
      const err = validateUploadFile(file);
      if (err) {
        addMsg(`📤 Uploaded: <strong>${esc(file.name)}</strong>`, "user");
        replyLikeChatGPT(`<strong>Upload Check Error:</strong> ${esc(err)}`, "toco-err");
        return;
      }
      addMsg(`📤 Uploaded <strong>${esc(file.name)}</strong> for error check`, "user");
      setBusy(true);
      const thinking = addMsg(
        `<span class="toco-thinking" aria-label="Toco is checking your file"><span class="toco-dot"></span><span class="toco-dot"></span><span class="toco-dot"></span><span>Checking ${esc(file.name)}…</span></span>`,
        "bot"
      );
      try {
        const fd = new FormData();
        fd.append("file", file);
        const resp = await fetch("/api/toco/check-file", { method: "POST", body: fd });
        const data = await resp.json().catch(() => ({}));
        thinking.remove();
        setBusy(false);
        if (!resp.ok) {
          replyLikeChatGPT(`<strong>File Check Issue:</strong> ${esc(data.error || "Could not read this file.")}`, "toco-err");
          return;
        }
        lastUploadAudit = data;
        let html = `I've checked <strong>${esc(data.filename)}</strong> (~${data.word_count} words) 🦜:`;
        if (data.strengths && data.strengths.length) {
          html += `<br><strong>What looks great:</strong><ul>${data.strengths.map(s => `<li>✓ ${esc(s)}</li>`).join("")}</ul>`;
        }
        if (data.errors && data.errors.length) {
          html += `<strong>Issues / errors to fix:</strong><ul>${data.errors.map(er => `<li>⚠ ${esc(er)}</li>`).join("")}</ul>`;
        } else {
          html += `<br><strong>Error check:</strong> ✓ No structural errors found!`;
        }
        if (data.suggestions && data.suggestions.length) {
          html += `<strong>Gentle improvements:</strong><ul>${data.suggestions.map(sg => `<li>💡 ${esc(sg)}</li>`).join("")}</ul>`;
        }
        replyLikeChatGPT(html);
      } catch (e) {
        thinking.remove();
        setBusy(false);
        replyLikeChatGPT(`<strong>Upload Error:</strong> ${esc(e.message || "Network error while checking the file.")}`, "toco-err");
      }
    };
  }

  function answerUserQuestion(rawQuestion) {
    const q = rawQuestion.trim();
    const low = q.toLowerCase();
    syncFlatStrings();
    const d = editorData;
    const editorHasData = Boolean((d.name || d.objective || d.experience || d.skills || d.projects).trim());
    const knownSkills = (d.skills || "").split(",").map(s => s.trim()).filter(Boolean);
    const activeSkills = knownSkills.length ? knownSkills : (lastUploadAudit?.skills || []);

    if (/create.*resume|build.*resume|make.*resume|create.*cv|build.*cv|generate.*resume/.test(low)) {
      const nameM = q.match(/name[:\s-]+([^,;]+)/i);
      const emailM = q.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
      const skillsM = q.match(/skills?[:\s-]+([^;\n]+)/i);
      const roleM = q.match(/(?:role|title|for)\s+(?:a\s+)?([A-Za-z0-9\s/+-]{3,40})/i);
      return openResumeCreatorCard({
        name: nameM ? nameM[1].trim() : "",
        email: emailM ? emailM[0] : "",
        skills: skillsM ? skillsM[1].trim() : "",
        role: roleM ? roleM[1].trim() : ""
      });
    }

    if (/upload|error|mistake|bug|problem|fix.*resume|check.*file/.test(low)) {
      if (lastUploadAudit) {
        const errs = lastUploadAudit.errors || [];
        return replyLikeChatGPT(
          errs.length
            ? `From your uploaded file <strong>${esc(lastUploadAudit.filename)}</strong>, here are the items to fix:<ul>${errs.map(e => `<li>⚠ ${esc(e)}</li>`).join("")}</ul>`
            : `Your uploaded file <strong>${esc(lastUploadAudit.filename)}</strong> passed all structural checks with no errors! You can also run it against a job description in <strong>ATS Screening</strong>.`
        );
      }
      return replyLikeChatGPT(
        `You can click the <strong>Upload icon (↑)</strong> right beside the message box to upload a <code>.pdf</code>, <code>.docx</code>, or <code>.txt</code> resume, and I will immediately check it for missing contact info, missing sections, length issues, and measurable impact!`
      );
    }

    if (/ats|score|keyword|screen|pass.*filter|match/.test(low)) {
      return replyLikeChatGPT(
        `To boost your <strong>ATS score</strong> 🎯:<ul>` +
        `<li><strong>Mirror exact keywords:</strong> Copy the exact tool &amp; skill names from the job description (e.g., <em>PostgreSQL</em> vs <em>Postgres</em>, <em>React</em>, <em>Docker</em>).</li>` +
        `<li><strong>Keep layout parser-friendly:</strong> Use our <strong>ATS Standard</strong> or <strong>Executive Classic</strong> template and export via <strong>Download PDF</strong>.</li>` +
        `<li><strong>Test before applying:</strong> Open the <strong>ATS Screening</strong> tab at the top, upload your resume or select your editor draft, and paste the target job description.</li></ul>`
      );
    }

    if (/bullet|experience|work history|project|impact|metric|quantify|verb/.test(low)) {
      return replyLikeChatGPT(
        `The strongest Experience &amp; Project bullets follow the <strong>Action + What You Built + Measurable Result</strong> formula 💡:<ul>` +
        `<li><em>Weak:</em> "Worked on backend APIs for the app."</li>` +
        `<li><em>Strong:</em> "Built 8 REST APIs in Python/Flask with PostgreSQL indexing, cutting average response time by <strong>38%</strong> for 12,000+ users."</li>` +
        `<li><strong>Power verbs to use:</strong> Architected, Automated, Built, Designed, Optimized, Led, Shipped, Reduced.</li></ul>`
      );
    }

    if (/skill|tech|stack|add.*skill|what skill/.test(low)) {
      const skillNote = activeSkills.length
        ? `I currently see <strong>${esc(activeSkills.slice(0, 6).join(", "))}</strong> in your profile. `
        : "";
      return replyLikeChatGPT(
        `${skillNote}For a clean <strong>Skills</strong> section:<ul>` +
        `<li><strong>Group or prioritize:</strong> Put your strongest job-matching languages &amp; frameworks first (6–12 items works best).</li>` +
        `<li><strong>Remove fluff:</strong> Skip basic tools like <em>MS Word</em> or <em>Internet browsing</em> unless a job asks for them.</li>` +
        `<li><strong>Prove them:</strong> Make sure every top skill appears at least once inside a Project or Experience bullet.</li></ul>`
      );
    }

    if (/cv|curriculum vitae|difference.*cv|academic|research|publication/.test(low)) {
      return replyLikeChatGPT(
        `Here is how to tailor a <strong>Curriculum Vitae (CV)</strong> vs a <strong>Resume</strong> 🎓:<ul>` +
        `<li><strong>Resume (1–2 pages):</strong> Focused on industry roles, key skills, and measurable impact.</li>` +
        `<li><strong>CV (2+ pages):</strong> Comprehensive record including Education, Publications, Research, Teaching, Grants, and Awards.</li>` +
        `<li>Try our <strong>Academic CV</strong>, <strong>Executive CV</strong>, or <strong>Research &amp; Technical CV</strong> templates under the <strong>Curriculum Vitae (CV)</strong> tab!</li></ul>`
      );
    }

    if (/fresher|student|intern|no experience|graduate|entry/.test(low)) {
      return replyLikeChatGPT(
        `If you're a <strong>student or fresher</strong>, recruiters focus heavily on potential and hands-on work 🌱:<ul>` +
        `<li><strong>Lead with Education &amp; Projects:</strong> Showcase 2–3 real projects with tech stack, live/GitHub links, and what each project achieved.</li>` +
        `<li><strong>Include internships, hackathons &amp; certifications:</strong> Even coursework capstones count when framed with clear results.</li>` +
        `<li><strong>Stick to 1 clean page:</strong> Use <strong>Executive Classic</strong> or <strong>Tech Compact</strong> for crisp scannability.</li></ul>`
      );
    }

    if (/length|page|how long|one page|two page|pdf|export|share/.test(low)) {
      return replyLikeChatGPT(
        `Resume length &amp; export guide 📄:<ul>` +
        `<li><strong>0–7 years experience:</strong> Aim for <strong>1 page</strong> (use our <em>Compact</em> spacing and <em>Page break guide</em> in the Editor).</li>` +
        `<li><strong>Senior / Academic CVs:</strong> <strong>2+ pages</strong> are completely normal when every line adds value.</li>` +
        `<li><strong>Exporting:</strong> Click <strong>Export &amp; Share</strong> in the Editor to download a print-ready A4 or US Letter PDF, or generate a public share link.</li></ul>`
      );
    }

    if (/summary|objective|bio|intro|headline/.test(low)) return draftSummary(low);
    if (/model|template|layout|design|format|style/.test(low)) return suggestModels(low);
    if (/review|check|audit|my resume|look|feedback/.test(low)) return reviewResumePolite();
    if (/add|remove|trim|delete|tip|improve/.test(low)) return giveTips();
    if (/^(hi|hello|hey|good\s*(morning|afternoon|evening)|thanks|thank you)\b/.test(low)) {
      return replyLikeChatGPT(
        `Hello! 🦜 I'm glad you're here. Ask me anything—like <em>"How do I write stronger project bullets?"</em>, <em>"What's a good ATS score?"</em>, or upload your resume using the <strong>↑ icon</strong> for an instant error check!`
      );
    }

    const contextHint = editorHasData
      ? `Looking at your current editor draft (${esc(d.name || "your resume")}${activeSkills.length ? `, skills: ${esc(activeSkills.slice(0, 4).join(", "))}` : ""}), `
      : lastUploadAudit
        ? `Looking at your uploaded file <strong>${esc(lastUploadAudit.filename)}</strong>, `
        : "";
    replyLikeChatGPT(
      `Here is my tailored advice for <strong>"${esc(q)}"</strong>:<br><br>` +
      `${contextHint}focus on 3 high-impact steps:<ul>` +
      `<li><strong>1. Align to the question/goal:</strong> Mirror the exact role terms and skills relevant to <em>${esc(q)}</em> in your top Summary and Skills.</li>` +
      `<li><strong>2. Show proof with numbers:</strong> Back up every claim with a concrete deliverable, scale, or percentage improvement.</li>` +
      `<li><strong>3. Keep it clean &amp; verified:</strong> Run your draft through <strong>ATS Screening</strong> or upload it with the <strong>↑ icon</strong> so we can catch any missing fields or keyword gaps.</li></ul>`
    );
  }

  if (form) {
    form.onsubmit = e => {
      e.preventDefault();
      if (isThinking) return;
      const q = (input.value || "").trim();
      if (!q) return;
      input.value = "";
      addMsg(esc(q), "user");
      answerUserQuestion(q);
    };
  }
}

initLanding();
initBitwipLanding();
initToucanBot();

if (shareTokenParam) {
  showTopScreen("public");
  api(`/public/resumes/${encodeURIComponent(shareTokenParam)}`)
    .then(r => {
      $("pub-title").textContent = r.title;
      const d = normalizeResumeData(r.data);
      applySheetClasses($("public-canvas"), d._style);
      $("public-canvas").innerHTML = renderResumeHTML(d);
    })
    .catch(err => {
      $("public-canvas").innerHTML = `<p class="err">${esc(err.message)}</p>`;
    });
} else if (currentResetToken) {
  showTopScreen("auth");
  showAuthView("reset");
  $("b-reset").disabled = true;
  api("/reset-password/validate?token=" + encodeURIComponent(currentResetToken))
    .then(() => { $("b-reset").disabled = false; })
    .catch(e => setAuthFeedback(e.message));
} else {
  api("/me")
    .then(j => enterLanding(j.name))
    .catch(() => {
      showTopScreen("auth");
      showAuthView("login");
      if (window._drawAuthLiquid) window._drawAuthLiquid();
    });
}
