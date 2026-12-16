// Build: inject projects.json into template.html -> index.html (static markup + inline data).
// Usage: node build.js
const fs = require("fs");
const path = require("path");

const dir = __dirname;
const data = JSON.parse(fs.readFileSync(path.join(dir, "projects.json"), "utf8"));
const tpl = fs.readFileSync(path.join(dir, "template.html"), "utf8");

const STATUS = {
  live: { label: "באוויר", cls: "live" },
  building: { label: "בבנייה", cls: "building" },
  waiting: { label: "מחכה לך", cls: "waiting" }
};
const MONTHS = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"];

const esc = (s) => String(s == null ? "" : s)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function fmtDate(s) {
  if (!s) return "";
  const p = String(s).split("-");
  if (p.length === 2) return MONTHS[+p[1] - 1] + " " + p[0];
  if (p.length === 3) return +p[2] + "." + p[1] + "." + p[0];
  return String(s);
}

const ARROW = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 12H5"/><path d="M12 5l-7 7 7 7"/></svg>';

const ICONS = {
  monitor: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8.5 20h7M12 16v4"/></svg>',
  book: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v17h4.5A2.5 2.5 0 0 1 20 22z"/></svg>',
  mountain: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 19.5l6.2-11 4.1 7.2 2.9-4.2 5.8 8z"/><circle cx="17.2" cy="5.6" r="1.6"/></svg>',
  headphones: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="2.5" y="14" width="4.5" height="6.5" rx="2"/><rect x="17" y="14" width="4.5" height="6.5" rx="2"/></svg>',
  pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M10.3 8.6l5.6 3.4-5.6 3.4z"/></svg>',
  film: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M7.6 5v14M16.4 5v14M3 9.6h4.6M3 14.4h4.6M16.4 9.6H21M16.4 14.4H21"/></svg>',
  flame: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.8c3.2 3.4 4.6 6 4.6 8.6a4.6 4.6 0 0 1-9.2 0c0-1.5.5-2.9 1.5-4.3"/><path d="M8.6 21h6.8"/></svg>',
  folder: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 7.5A2.5 2.5 0 0 1 5.5 5h3.2c.7 0 1.3.3 1.8.8l1 1.2h7A2.5 2.5 0 0 1 21 9.5v7A2.5 2.5 0 0 1 18.5 19h-13A2.5 2.5 0 0 1 3 16.5z"/></svg>',
  star: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.2l6.4 11H5.6z"/><path d="M12 20.8l-6.4-11h12.8z"/></svg>'
};

function card(p, i) {
  const st = STATUS[p.status] || STATUS.building;
  const delay = Math.min(i * 30, 240);
  const btn = p.url
    ? `<a class="btn" href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.linkLabel || "לאתר")}${ARROW}</a>`
    : "";
  return `<article class="card" style="animation-delay:${delay}ms">
        <div class="card-top"><span class="ico">${ICONS[p.icon] || ICONS.book}</span><span class="pill ${st.cls}"><i></i>${st.label}</span></div>
        <h3>${esc(p.name)}</h3>
        <p><span class="tag-short">${esc(p.taglineShort || p.tagline)}</span><span class="tag-full">${esc(p.tagline)}</span></p>
        <div class="foot"><span class="date">עודכן ${fmtDate(p.updated)}</span>${btn}</div>
      </article>`;
}

const projects = data.projects || [];
const counts = { live: 0, building: 0, waiting: 0 };
projects.forEach((p) => { if (counts[p.status] != null) counts[p.status]++; });

const stats = [["live", "באוויר"], ["building", "בבנייה"], ["waiting", "מחכה לך"]]
  .map(([k, label]) => `<span class="stat ${k}"><i></i><b>${counts[k]}</b>${label}</span>`)
  .join("");

const cats = ((data.meta && data.meta.categories) || []).slice();
projects.forEach((p) => { if (cats.indexOf(p.category) === -1) cats.push(p.category); });

let idx = 0;
const board = cats.map((cat) => {
  const list = projects.filter((p) => p.category === cat);
  if (!list.length) return "";
  const cards = list.map((p) => card(p, idx++)).join("\n      ");
  return `<section class="cat">
    <div class="sec"><h2>${esc(cat)}</h2><div class="line"></div><span class="count">${list.length} פרויקטים</span></div>
    <div class="grid">
      ${cards}
    </div>
  </section>`;
}).join("\n  ");

const updatedLine = data.meta && data.meta.updated ? "עודכן לאחרונה: " + fmtDate(data.meta.updated) : "";

let out = tpl
  .replace("<!--STATS-->", stats)
  .replace("<!--CARDS-->", board)
  .replace('<div id="updated-line"></div>', `<div id="updated-line">${updatedLine}</div>`)
  .replace("/*__DATA__*/", JSON.stringify(data).replace(/<\//g, "<\\/"));

fs.writeFileSync(path.join(dir, "index.html"), out);
console.log("built index.html", out.length, "bytes;", projects.length, "projects");
