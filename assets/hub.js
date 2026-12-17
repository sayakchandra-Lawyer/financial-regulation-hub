/* The Geeky Lawyer: shared engine (header, theme, data loading, search, Counsel’s Clerk) */
"use strict";
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const trunc = (s, n) => { s = String(s || ""); if (s.length <= n) return s; let c = s.slice(0, n - 1); const sp = c.lastIndexOf(" "); if (sp > n * 0.6) c = c.slice(0, sp); return c.replace(/[\s,;:–—-]+$/, "") + "…"; };
const store = {
  get(k, d) { try { const v = localStorage.getItem("hub." + k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("hub." + k, v); } catch (e) {} }
};
/* the visitor's own recent searches, kept only in this browser */
const Recent = {
  all() { try { const a = JSON.parse(store.get("recent", "[]")); return Array.isArray(a) ? a.filter(x => typeof x === "string") : []; } catch (e) { return []; } },
  add(q) { q = String(q || "").replace(/\s+/g, " ").trim().slice(0, 80); if (q.length < 2) return; const a = [q, ...this.all().filter(x => x.toLowerCase() !== q.toLowerCase())].slice(0, 6); store.set("recent", JSON.stringify(a)); },
  clear() { store.set("recent", "[]"); },
  html(cls) { const a = this.all(); return a.length ? `${a.map(t => `<button type="button" class="${cls || "chip"}" data-q="${esc(t)}">${esc(t)}</button>`).join("")}<button type="button" class="lnk rclr" data-rclear>Clear</button>` : ""; }
};
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
function fmtDate(iso, withYear = true) {
  const m = String(iso || "").match(/^(\d{4})-(\d{2})-(\d{2})/); if (!m) return iso || "";
  return `${+m[3]} ${MONTHS[+m[2] - 1]}${withYear ? " " + m[1] : ""}`;
}
function cleanMeta(s){return String(s||"").replace(/\bupdated\s+updated\b/gi,"updated").replace(/\bupdated\s+as amended\b/gi,"as amended").replace(/\s+/g," ").trim();}
function checkedLine(it,reg){const d=it&&(it.updated||it.issue);return d?`Summary checked against the ${reg||"official"} text as updated ${fmtDate(d)} · Source: ${reg||"official text"}`:"";}
/* dates typed inside change summaries ("01-01-2027") shown the same way as the site's own dates ("1 Jan 2027") */
const dmy = s => String(s).replace(/\b([0-3]?\d)[-./]([01]?\d)[-./]((?:19|20)\d\d)\b/g, (m, d, mo, y) => (+mo >= 1 && +mo <= 12 && +d >= 1 && +d <= 31) ? `${+d} ${MONTHS[+mo - 1]} ${y}` : m);
const dmyDeep = o => typeof o === "string" ? dmy(o) : Array.isArray(o) ? o.map(dmyDeep) : o && typeof o === "object" ? Object.fromEntries(Object.entries(o).map(([k, v]) => [k, /^(date|effective|issue|updated|url|id|ref)$/.test(k) ? v : dmyDeep(v)])) : o;
async function getJSON(url) { const r = await fetch(url, { cache: "no-cache" }); if (!r.ok) throw new Error(url + " " + r.status); const j = await r.json(); return /(updates|changes|news|summaries)\.json(\?|$)/.test(url) ? dmyDeep(j) : j; }

/* ---------- icons ---------- */
const I = {
  rbi: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 9.5 12 4l9 5.5"/><path d="M5 10v8M9.5 10v8M14.5 10v8M19 10v8"/><path d="M3 20h18"/></svg>',
  sebi: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 19h18"/><path d="m4 15 5-5 4 3 7-7"/><path d="M15 6h5v5"/></svg>',
  irdai: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8 7.5 9.5 4.3-1.5 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2.2 2.2L15.5 10"/></svg>',
  jud: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 4v16M7 20h10"/><path d="M5 7h14"/><path d="m5 7-3 6a3 3 0 0 0 6 0zM19 7l-3 6a3 3 0 0 0 6 0z"/></svg>',
  fema: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.5 5.3 3.5 8.5s-1.1 6.1-3.5 8.5M12 3.5C9.6 5.9 8.5 8.8 8.5 12s1.1 6.1 3.5 8.5"/></svg>',
  dpdp: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.4 3.1 8.3 7.5 9.5 4.4-1.2 7.5-5.1 7.5-9.5V6z"/><rect x="9" y="11" width="6" height="5" rx="1"/><path d="M10.2 11V9.6a1.8 1.8 0 0 1 3.6 0V11"/></svg>',
  ibc: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 12a7.5 7.5 0 1 1-2.2-5.3"/><path d="M19.8 4.5v3.6h-3.6"/><path d="M8.5 12.5h7M8.5 15h4.5"/><path d="M10 9.5h4"/></svg>',
  ifsc: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20.5h16"/><path d="M6 20.5V10l4-2v12.5"/><path d="M10 20.5V5l6 2.5v13"/><path d="M16 20.5v-8l3 1.5v6.5"/><path d="M12.5 10h1M12.5 13h1M12.5 16h1"/></svg>',
  exchanges: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 20.5h17"/><path d="M4 16l4.5-5 3.5 3 4-5.5 4 3.5"/><path d="M16 8.5h4v4"/><path d="M6 20.5v-2M10 20.5v-3.5M14 20.5v-2.5M18 20.5v-4"/></svg>',
  companies: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20.5V8l8-4.5L20 8v12.5"/><path d="M2.5 20.5h19"/><path d="M8 11v6M12 11v6M16 11v6"/><path d="M7 8.5h10"/></svg>',
  nhb: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 11L12 4l8.5 7"/><path d="M5.5 9.5v10h13v-10"/><path d="M10 19.5v-5h4v5"/><path d="M15.5 6.2V4.5h2v3.3"/></svg>',
  laws: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3.5v17"/><path d="M7 20.5h10"/><path d="M4.5 7h15"/><path d="M7 7l-3 6.5a3 3 0 0 0 6 0z"/><path d="M17 7l-3 6.5a3 3 0 0 0 6 0z"/></svg>',
  misc: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.5"/><rect x="3.5" y="13.5" width="7" height="7" rx="1.5"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.5"/></svg>',
  search: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  moon: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>',
  sun: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>',
  arrow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  ext: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M7 17 17 7M9 7h8v8"/></svg>',
  map: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="2.5"/><circle cx="4.5" cy="5" r="1.8"/><circle cx="19.5" cy="5" r="1.8"/><circle cx="4.5" cy="19" r="1.8"/><circle cx="19.5" cy="19" r="1.8"/><path d="m6 6.3 4.2 4M18 6.3l-4.2 4M6 17.7l4.2-4M18 17.7l-4.2-4"/></svg>',
  menu: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  logo: '<svg width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="16" cy="16" r="14" stroke-width="1.6" opacity=".9"/><circle cx="16" cy="16" r="11.6" stroke-width=".9" stroke-dasharray="1.2 2" opacity=".7"/><path transform="translate(5.8 5.4) scale(.85)" stroke-width="2.4" d="M6 4.5h12M6 9h12M8.5 4.5h1.5a4.5 4.5 0 0 1 0 9H6.5l7.5 7"/></svg>',
  grow: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>',
  shrink: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M20 10h-6V4M4 14h6v6M14 10l7-7M10 14l-7 7"/></svg>',
  gavel: '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><g fill="currentColor"><rect x="9" y="2.5" width="11" height="6" rx="1.5" transform="rotate(45 14.5 5.5)"/><rect x="2" y="13.2" width="11" height="2.8" rx="1.2" transform="rotate(-45 7.5 14.6)"/><rect x="11" y="19" width="11" height="2.6" rx="1.2"/></g></svg>',
};
const JUDGE_SVG = `<svg viewBox="0 0 64 64" aria-hidden="true" class="jsvg">
  <path d="M10 64c2-12 10-18 22-18s20 6 22 18z" fill="#1F1E1D"/>
  <path d="M27 46h10l-2 10h-6z" fill="#FFFFFF"/><path d="M32 47v9" stroke="#C9C4BA" stroke-width="1"/>
  <g fill="#F4F1EA" stroke="#BDB6A8" stroke-width="1.2">
    <circle cx="14" cy="40" r="5"/><circle cx="50" cy="40" r="5"/><circle cx="13" cy="32" r="5.2"/><circle cx="51" cy="32" r="5.2"/>
    <circle cx="15" cy="24" r="5.4"/><circle cx="49" cy="24" r="5.4"/><circle cx="20" cy="16" r="6"/><circle cx="44" cy="16" r="6"/>
    <circle cx="32" cy="12" r="7.5"/><circle cx="26" cy="13" r="6"/><circle cx="38" cy="13" r="6"/>
  </g>
  <ellipse cx="32" cy="31" rx="12" ry="14" fill="#F2C8A0"/>
  <path d="M21 22c4-5 18-5 22 0" fill="#F4F1EA" stroke="#BDB6A8" stroke-width="1.2"/>
  <g fill="none" stroke="#1F1E1D" stroke-width="1.6"><circle cx="27" cy="31" r="3.4"/><circle cx="37" cy="31" r="3.4"/><path d="M30.4 31h3.2"/></g>
  <g class="jeyes" fill="#1F1E1D"><circle cx="27" cy="31" r="1.2"/><circle cx="37" cy="31" r="1.2"/></g>
  <path d="M23.5 25.5l6-1.2M40.5 25.5l-6-1.2" stroke="#7A6A58" stroke-width="1.6" stroke-linecap="round"/>
  <path d="M28 39c2.5 1.6 5.5 1.6 8 0" fill="none" stroke="#9A5B3E" stroke-width="1.6" stroke-linecap="round"/>
</svg>`;

/* ---------- theme + chrome ---------- */
function applyTheme(t) {
  const sys = typeof SYS_DARK !== "undefined" && SYS_DARK && SYS_DARK.matches ? "dark" : "light";
  document.documentElement.dataset.theme = t === "light" || t === "dark" ? t : sys;
  const b = $("#themebtn"); if (!b) return;
  const dark = isDark(); b.innerHTML = dark ? I.sun : I.moon; b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
}
/* follow the device's light/dark setting until the reader picks one with the toggle */
const SYS_DARK = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
function isDark() { const t = document.documentElement.dataset.theme; return t ? t === "dark" : !!(SYS_DARK && SYS_DARK.matches); }
applyTheme(store.get("theme", ""));
/* colour scheme: green (default) or navy and gold */
function applyPalette(p) {
  const navy = p === "navy"; if (navy) document.documentElement.dataset.palette = "navy"; else delete document.documentElement.dataset.palette;
  const b = $("#palbtn"); if (!b) return;
  b.setAttribute("aria-label", navy ? "Switch to green colours" : "Switch to navy and gold colours"); b.title = navy ? "Colours: navy and gold (switch to green)" : "Colours: green (switch to navy and gold)";
  b.innerHTML = `<svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="8" fill="${navy ? "#13263D" : "#192E2A"}" stroke="currentColor" stroke-width="1.2"/><path d="M10 2a8 8 0 0 1 0 16z" fill="${navy ? "#B58B51" : "#B86240"}"/></svg>`;
}
applyPalette(store.get("palette", ""));
if (SYS_DARK && SYS_DARK.addEventListener) SYS_DARK.addEventListener("change", () => applyTheme(store.get("theme", "")));
/* entrance animations only when the page is actually on screen, so content never stays hidden at opacity 0 */
if (document.visibilityState === "visible" && !(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches)) document.documentElement.classList.add("anim");

/* research rail: on regulator and judgment pages, a left column with every regulator and your workspace */
function hubRail(hub, opts) {
  const live = hub.sections.filter(s => s.status === "live");
  if (!live.some(s => s.id === opts.active) || $("#hrail")) return;
  const root = opts.root || "", h = document.documentElement;
  const n = f => { try { return f(); } catch (e) { return 0; } };
  const name = s => s.id === "jud" ? "Financial Law Reporter" : s.id === "exchanges" ? "Stock exchanges" : s.id === "laws" ? "Other laws" : s.short;
  const a = (href, t, on, c) => `<a href="${href}"${on ? ' class="on" aria-current="page"' : ""}>${esc(t)}${c ? `<i>${c}</i>` : ""}</a>`;
  const el = document.createElement("aside"); el.id = "hrail"; el.className = "hrail"; el.setAttribute("aria-label", "Research");
  el.innerHTML = `<div class="rin"><b>Regulators and laws</b>${live.filter(s => s.id !== "jud").map(s => a(root + s.href, name(s), s.id === opts.active)).join("")}
    <b>Research</b>${a(root + "results/", "Search everything")}${a(root + "judgments/", "Financial Law Reporter", opts.active === "jud")}${a(root + "calendar/", "Regulatory Clock")}${a(root + "diff/", "Regulatory Diff")}
    <b>Your workspace</b>${a(root + "watchlist/", "Watchlist", false, n(() => Object.keys(Watch.all()).length))}${a(root + "collections/", "Collections", false, n(() => Coll.all().length))}${a(root + "dashboard/", "Saved entities", false, n(() => Profiles.all().length))}
    <button type="button" class="rtog" id="rtog" aria-expanded="true" aria-controls="hrail">« Hide sidebar</button></div>
    <button type="button" class="ropen" id="ropen" aria-label="Show sidebar" title="Show sidebar">»</button>`;
  document.body.appendChild(el);
  h.classList.add("hasrail");
  const set = off => { h.classList.toggle("railoff", off); store.set("rail", off ? "off" : "on"); $("#rtog").setAttribute("aria-expanded", off ? "false" : "true"); };
  if (store.get("rail", "on") === "off") h.classList.add("railoff");
  $("#rtog").addEventListener("click", () => set(true));
  $("#ropen").addEventListener("click", () => set(false));
  const fit = () => { const t = $("#top"); if (t) h.style.setProperty("--toph", t.offsetHeight + "px"); };
  fit(); addEventListener("resize", fit);
}

function renderChrome(hub, opts) {
  const root = opts.root || "";
  /* five destinations; every section and tool has a home in one of them */
  const live = hub.sections.filter(s => s.status === "live"), byId = Object.fromEntries([...live, ...(hub.tools || [])].map(x => [x.id, x]));
  const L = (id, label) => byId[id] ? [root + byId[id].href, label || byId[id].short, id] : null;
  const G = (slug, t) => [root + "guides/" + slug + "/", t, "guide-" + slug];
  const MENU = [
    ["research", "Research", [["By regulator or law", live.filter(s => s.id !== "jud").map(s => L(s.id, s.id === "exchanges" ? "Stock exchanges" : s.id === "laws" ? "Other relevant laws" : s.short))],
      ["Research tools", [[root + "results/", "Search everything", "results"], [root + "#defs", "Defined terms across regulators", "defs"], L("jud", "Financial Law Reporter"), hub.ai_endpoint ? [root + "#clerk", "Counsel’s Clerk", "clerk"] : null]]]],
    ["monitor", "Changes and dates", [["What is changing", [[root + "latest/", "Latest changes", "latest"], [root + "latest/?p=month", "What changed this month", "month"], L("calendar", "Regulatory Clock"), [root + "diff/", "Regulatory Diff", "diff"]]], ["Stay informed", [[root + "follow/", "Follow updates (RSS)", "follow"], L("newsletter", "Monthly newsletter")]]]],
    ["guides", "Guides", [["Transaction guides", [L("guides", "All task guides"), G("change-in-control", "Change in control of an NBFC"), G("ecb", "Raising an ECB"), G("ncd-issue", "Issuing listed NCDs"), G("sarfaesi", "Enforcing under SARFAESI"), G("loan-closure", "Closing a loan")]], ["Cross-regulator topics", [L("topic-ads", "Advertising and marketing rules")]]]],
    ["entity", "My workspace", [["Your business", [L("entity", "My Regulatory Universe"), L("dashboard", "My dashboard")]], ["Saved", [[root + "watchlist/", "Watchlist", "watchlist"], L("collections", "Collections")]]]],
    ["intel", "More", [["About this site", [L("faq", "Common questions"), [root + "about/", "About", "about"], [root + "feedback/", "Feedback", "feedback"]]]]]
  ];
  const grpOf = id => !id ? "overview" : (MENU.find(([, , gs]) => gs.some(([, items]) => items.some(x => x && x[2] === id))) || [""])[0];
  const act = grpOf(opts.active);
  const link = x => `<a href="${x[0]}"${x[2] === opts.active ? ' aria-current="page" class="on"' : ""}${x[2] === "clerk" ? " data-clerk" : ""}>${esc(x[1])}</a>`;
  const panel = gs => gs.map(([h, items]) => `<div class="mgrp"><b>${esc(h)}</b>${items.filter(Boolean).map(link).join("")}</div>`).join("");
  const top5 = `<a class="mi${act === "overview" ? " on" : ""}" href="${root || "./"}">Overview</a>` + MENU.map(([id, t, gs]) =>
    `<div class="mwrap"><button type="button" class="mi${act === id ? " on" : ""}" aria-expanded="false" aria-controls="mdd-${id}">${t}<svg class="car" width="10" height="10" viewBox="0 0 10 10" aria-hidden="true"><path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button><div class="mdd" id="mdd-${id}" hidden>${panel(gs)}</div></div>`).join("");
  const srch = `<form class="hsrch" action="${root}results/" role="search"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><label class="sr" for="hq">Search everything</label><input id="hq" name="q" type="search" placeholder="Search everything" autocomplete="off"><kbd title="Press / or Ctrl+K">/</kbd></form>`;
  /* the menu behind the Menu button: its own search box first, then one folding group per destination (the group you are in starts open) */
  const dsrch = `<form class="dsrch" action="${root}results/" role="search"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><label class="sr" for="mq">Search everything</label><input id="mq" name="q" type="search" placeholder="Search everything" autocomplete="off" enterkeyhint="search"></form>`;
  const drawer = `${dsrch}<a href="${root || "./"}" class="dhome">Overview</a>${MENU.map(([id, t, gs]) => `<details class="dgrp"${act === id ? " open" : ""}><summary class="dh">${t}</summary>${panel(gs)}</details>`).join("")}`;
  $("#top").innerHTML = `<a class="brand" href="${root || "./"}"><span class="logo">${I.logo}</span><span><b>${esc(hub.title)}</b><small>${esc(opts.sub || hub.tagline)}</small></span></a>
    <nav class="mnav" aria-label="Site">${top5}</nav>
    <div class="nav">${srch}<div class="navl" id="navl">${drawer}</div><button class="iconbtn" id="palbtn" type="button"></button><button class="iconbtn" id="themebtn" type="button"></button><button class="iconbtn" id="menubtn" type="button" aria-label="Menu" aria-expanded="false" aria-controls="navl">${I.menu}<span class="mlab">Menu</span></button></div>`;
  $("#top").className = "top";
  /* keyboard and screen-reader users can jump past the header */
  const mainEl = $("main");
  if (mainEl && !$("#skip")) {
    const sk = document.createElement("a"); sk.id = "skip"; sk.className = "skip"; sk.href = "#"; sk.textContent = "Skip to content";
    sk.addEventListener("click", e => { e.preventDefault(); const tgt = $("#view h1") || $("main h1") || mainEl; tgt.setAttribute("tabindex", "-1"); tgt.focus(); });
    document.body.insertBefore(sk, document.body.firstChild);
  }
  hubRail(hub, opts);
  const mb = $("#menubtn"), nl = $("#navl");
  const setMenu = on => { nl.classList.toggle("open", on); document.documentElement.classList.toggle("menuopen", on); mb.setAttribute("aria-expanded", on ? "true" : "false"); mb.innerHTML = (on ? I.close : I.menu) + '<span class="mlab">Menu</span>'; };
  mb.addEventListener("click", e => { e.stopPropagation(); setMenu(!nl.classList.contains("open")); });
  document.addEventListener("click", e => { if (!e.target.closest("#navl")) setMenu(false); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") setMenu(false); });
  nl.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
  const mws = $$(".mwrap", $("#top"));
  const shut = keep => mws.forEach(w => { if (w === keep) return; $(".mdd", w).hidden = true; $(".mi", w).setAttribute("aria-expanded", "false"); });
  mws.forEach(w => { const b = $(".mi", w), d = $(".mdd", w);
    b.addEventListener("click", e => { e.stopPropagation(); const open = d.hidden; shut(w); d.hidden = !open; b.setAttribute("aria-expanded", open ? "true" : "false"); });
    w.addEventListener("keydown", e => { if (e.key === "Escape") { shut(); b.focus(); } }); });
  document.addEventListener("click", e => { if (!e.target.closest(".mwrap")) shut(); });
  /* Counsel's Clerk from the menu: open it here when the page has it, else on the home page */
  $$("[data-clerk]", $("#top")).forEach(a => a.addEventListener("click", e => { if ($("#judge")) { e.preventDefault(); shut(); setMenu(false); openJudge(); } }));
  fitNav(); if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitNav);
  applyTheme(store.get("theme", ""));
  applyPalette(store.get("palette", ""));
  $("#palbtn").addEventListener("click", () => { const p = document.documentElement.dataset.palette === "navy" ? "green" : "navy"; store.set("palette", p); applyPalette(p); });
  $("#themebtn").addEventListener("click", () => { const t = isDark() ? "light" : "dark"; store.set("theme", t); applyTheme(t); });
  const f = $("#foot");
  if (f) {
    f.className = "foot";
    const fl = [["about/", "About"], ["faq/", "Common questions"], ["follow/", "Follow updates"], ["watchlist/", "Watchlist"], ["feedback/", "Feedback"], ["contact/", "Contact"], ["disclaimer/", "Disclaimer & privacy"]];
    f.innerHTML = `<nav class="flinks" aria-label="Site">${fl.map(([h, t]) => `<a href="${root}${h}"${opts.active === h.slice(0, -1) ? ' aria-current="page"' : ""}>${t}</a>`).join("")}</nav><span><b>Not legal advice.</b> An independent, unofficial summary for general information. It may be incomplete or out of date and is not endorsed by any regulator. Verify every point against the official text before relying on it.</span><span>Site notes and summaries © Sayak Chandra, <a href="https://creativecommons.org/licenses/by-nc/4.0/" rel="license noopener">CC BY-NC 4.0</a>; site code MIT. Official texts belong to their sources.</span><span id="asof"></span>`;
    /* the Feedback link carries the page the reader was on, so the form can prefill it */
    const fb = f.querySelector(`a[href="${root}feedback/"]`);
    if (fb && opts.active !== "feedback") fb.addEventListener("click", () => { fb.href = `${root}feedback/?from=${encodeURIComponent(location.pathname + location.hash)}`; });
    /* one freshness line on every page; the home page writes a fuller one of its own */
    if (opts.root && !opts.noAsof) Promise.all([getJSON(root + "news.json").catch(() => ({})), getJSON(root + "changes.json").catch(() => ({}))]).then(([n, c]) => {
      const a = $("#asof"); if (!a || a.textContent) return;
      const chk = String(n.updated || "").slice(0, 10), last = Object.values(c.items || {}).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d) && d <= new Date(Date.now() + 330 * 6e4).toISOString().slice(0, 10)).sort().pop();
      const parts = [/^\d{4}-\d{2}-\d{2}$/.test(chk) ? `Headlines checked three times a day (last: ${fmtDate(chk)})` : "", last ? `Latest rule change recorded: ${fmtDate(last)}` : ""].filter(Boolean);
      a.textContent = parts.length ? parts.join(". ") + "." : "";
    });
  }
  document.addEventListener("keydown", e => {
    if (e.key === "/" && !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)) { const q = $("main .search input") || $("#hq"); if (q) { e.preventDefault(); q.focus(); } }
    /* Ctrl+K or Cmd+K opens search from anywhere, as in most research tools */
    if ((e.ctrlKey || e.metaKey) && !e.altKey && String(e.key).toLowerCase() === "k") { const q = $("main .search input:not([hidden])") || $("#hq") || $("#mq"); e.preventDefault(); if (q && q.offsetParent) { q.focus(); q.select && q.select(); } else location.href = root + "results/"; }
  });
}

/* ---------- section data model (RBI-style register) ---------- */
const LAYERS = [["CAT-BL", "Base Layer", "bl"], ["CAT-ML", "Middle Layer", "ml"], ["CAT-UL", "Upper Layer", "ul"], ["CAT-TL", "Top Layer", "tl"]];
const cleanName = s => String(s || "").replace(/^Master Directions? [–-] /, "").replace(/^Reserve Bank of India \(([^)]*)\) /, "");
const stripChecked = s => String(s || "").replace(/\s*\((?:re)?checked[^)]*\)/gi, "").replace(/\s*\[(?:re)?checked[^\]]*\]/gi, "");
function statusClass(st) { st = String(st || "").toLowerCase(); return /supersed|repeal|withdrawn|replaced|removed from/.test(st) ? "old" : /draft|proposed|bill pending|notified;|enacted: comes into force/.test(st) ? "draft" : "live"; }
function sectionCounts(M){const total=M.items.length;const inForce=(M.meta&&M.meta.in_force)||M.items.filter(x=>x.sc==="live").length;return{total,inForce,other:total-inForce,asOf:(M.meta&&M.meta.as_of)||""};}
function splitPara(line) {
  const m = String(line).match(/^((?:paras?|sections?|ss?\.|chapter|annex|rule|regulation|reg\.)\s*[^:]{1,40}):\s*(.+)$/i);
  return m ? [m[1].replace(/^paras?\s*/i, "para ").replace(/^sections?\s*/i, "s. "), m[2]] : ["", String(line)];
}
/* ---------- full law names: short forms ("RBI Act 1934", "Act ss. 11 to 15", "LODR") shown with the full title, linked to the official text ---------- */
let LAWS = { laws: {}, rules: [] }, LAWS_P = null;
const LAW_FIELDS = ["title", "obl", "time", "cons", "applies", "excluded", "concepts"];
function hubLaws(base) {
  return LAWS_P || (LAWS_P = getJSON((base || HUB_ROOT) + "assets/laws.json").then(j => (LAWS = j)).catch(() => LAWS));
}
function lawRx(sec, ref) {
  const key = (ref ? sec : "") + "|rx", c = LAWS._rx || (LAWS._rx = {});
  if (!c[key]) { const rs = LAWS.rules.filter(r => !r.sec || (ref && r.sec === sec)); c[key] = { rs, R: rs.length ? new RegExp(rs.map(r => "(" + r.re + ")").join("|"), "g") : null }; }
  return c[key];
}
/* split text into plain strings and law hits */
function lawSegs(text, sec, ref) {
  text = String(text || ""); const out = [], { rs, R } = lawRx(sec, ref); if (!R) return [text];
  let last = 0, m; R.lastIndex = 0;
  while ((m = R.exec(text))) {
    if (!m[0]) { R.lastIndex++; continue; }
    const i = m.slice(1).findIndex(x => x !== undefined), r = rs[i];
    if (m.index > last) out.push(text.slice(last, m.index));
    out.push({ ids: r.laws.filter(id => LAWS.laws[id]), src: m[0], tail: r.tail || "" });
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}
const LAW_UNIT = /^\s+(?=(?:ss?\.|rr?\.|rules?\b|regs?\b|regulations?\b|chapters?\b|paras?\b|sections?\b|part\b|schedule\b))/i;
/* mode "text" returns plain text, "html" links each law; first = expand only the first mention of each law */
function lawRender(text, sec, o) {
  o = o || {}; const seen = o.seen || new Set(), html = o.html, segs = lawSegs(text, sec, o.ref);
  const tidy = s => o.ref ? s.replace(/\b(ss?|rr?)\.(?=\d)/g, "$1. ") : s;
  let out = "", prevLaw = false;
  segs.forEach(s => {
    if (typeof s === "string") { let t = prevLaw ? s.replace(LAW_UNIT, ", ") : s; t = tidy(t); out += html ? esc(t) : t; prevLaw = false; return; }
    if (!s.ids.length || (o.first && s.ids.every(id => seen.has(id)))) { out += html ? esc(s.src) : s.src; prevLaw = false; return; }
    const names = s.ids.map(id => { seen.add(id); const L = LAWS.laws[id]; return html && L.url ? `<a class="lnk" href="${esc(L.url)}" target="_blank" rel="noopener">${esc(L.name)}</a>` : (html ? esc(L.name) : L.name); });
    out += names.join(" and ") + (s.tail ? ", " + s.tail : ""); prevLaw = !s.tail;
  });
  return out;
}
const lawText = (t, sec, ref) => lawRender(t, sec, { ref });
const lawHtml = (t, sec, o) => lawRender(t, sec, Object.assign({ html: true }, o || {}));
const cleanPowers = arr => (arr || []).filter(x => !/^\s*UNVERIFIED\b/i.test(x));
/* "Mentions" row on an instrument: codes of instruments in this section become named links,
   codes already listed under Related rules are left out, plain names go through the law linker */
function hubMentions(M, it, links, sec) {
  const shown = new Set((links || []).map(l => l.id)), seen = new Set(), chips = [], text = [];
  (it.xrefs || []).forEach(x => {
    const k = String(x || "").trim(); if (!k || seen.has(k) || k === it.id) return; seen.add(k);
    const t = M.byId.get(k);
    if (t) { if (!shown.has(k)) chips.push(`<a class="chip c2" href="#d/${encodeURIComponent(k)}" title="${esc(t.label)}">${esc(t.label)}</a>`); }
    else text.push(k);
  });
  if (!chips.length && !text.length) return "";
  return `<div class="ob"><span style="min-width:130px" class="tag">Mentions</span><span style="font-size:14px;flex:1;min-width:0">${chips.length ? `<span class="filter" style="margin:0">${chips.join("")}</span>` : ""}${text.length ? `<span style="display:block${chips.length ? ";margin-top:6px" : ""}">${lawHtml(text.join("; "), sec, { first: true })}</span>` : ""}</span></div>`;
}
/* every law an instrument cites, in order, leaving out the instrument's own Act */
function lawsCited(it, sec) {
  const ids = [], add = (t, ref) => lawSegs(t, sec, ref).forEach(s => { if (typeof s !== "string") s.ids.forEach(id => { if (!ids.includes(id)) ids.push(id); }); });
  add(it.ref, true); cleanPowers(it.powers).forEach(x => add(x)); (it.xrefs || []).forEach(x => add(x)); add(it.consGen);
  LAW_FIELDS.forEach(f => [].concat(it[f] || []).forEach(x => add(x)));
  const own = String(it.title || "").replace(/^The /, "");
  return ids.filter(id => { const n = LAWS.laws[id].name; return !(own.startsWith(n) && !/^,/.test(own.slice(n.length))); }).map(id => LAWS.laws[id]);
}
function lawsCitedHtml(it, sec) {
  const L = lawsCited(it, sec);
  return L.length ? `<dt>Laws referred to</dt><dd>${L.map(l => l.url ? `<a class="lnk" href="${esc(l.url)}" target="_blank" rel="noopener">${esc(l.name)}</a>` : esc(l.name)).join("<br>")}</dd>` : "";
}
async function loadSection(sec, base, opts) {
  const lazyDefs = !!(opts && opts.lazyDefs);
  await hubLaws(base);
  const p = x => base + x;
  const [reg, graph, defs, gloss, upd] = await Promise.all([
    getJSON(p(sec.data.register)), getJSON(p(sec.data.graph)).catch(() => null),
    sec.data.definitions && !lazyDefs ? getJSON(p(sec.data.definitions)).catch(() => null) : null,
    sec.data.glossary ? getJSON(p(sec.data.glossary)).catch(() => null) : null,
    sec.data.updates ? getJSON(p(sec.data.updates)).catch(() => null) : null]);
  const M = { sec, base, meta: reg.meta || {}, items: [], byId: new Map(), themes: [], defs: [], gloss: [], updates: [], updMeta: {}, layerMin: new Map(), lensOf: new Map(), links: new Map(), applyBasis: new Map() };
  /* lenses: RBI uses the cumulative SBR layers; other sections name their own entity lenses in hub.json */
  M.lenses = sec.lenses ? sec.lenses.map(l => [l.id, l.name, l.key || l.id.toLowerCase(), l.desc || ""]) : LAYERS;
  M.cumulative = sec.lenses ? !!sec.cumulative : true;
  reg.instruments.forEach(r => {
    const it = {
      id: r.id, label: cleanName(r.short_name || r.title), title: r.title, type: r.type, theme: r.theme, status: r.status || "",
      sc: statusClass(r.status), url: r.official_url, pdf: r.official_pdf, ref: r.reference_no, issue: r.issue_date, updated: r.updated_as_on,
      effective: r.effective_date, dept: r.issuing_department, powers: r.statutory_powers || [], applies: r.applies_to || [], excluded: r.excluded || [],
      concepts: r.key_concepts || [], obl: r.core_obligations || [], time: r.timelines || [], cons: r.consequences_stated || [],
      consGen: r.consequences_general || "", xrefs: r.cross_references || [], repeals: r.repeals || "", raw: r
    };
    if (it.type === "Superseded instrument") it.sc = "old";
    M.items.push(it); M.byId.set(it.id, it);
  });
  // subjects in the order given by the section config
  const order = sec.subjects || [];
  const byTheme = new Map();
  M.items.forEach(it => { if (!byTheme.has(it.theme)) byTheme.set(it.theme, []); byTheme.get(it.theme).push(it); });
  const names = [...order.map(o => o.theme).filter(t => byTheme.has(t)), ...[...byTheme.keys()].filter(t => !order.some(o => o.theme === t))];
  names.forEach((t, i) => {
    const o = order.find(x => x.theme === t) || {};
    M.themes.push({ name: t, nice: o.nice || t, slug: (o.slug || t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")), idx: (i % 6) + 1, history: !!o.history, items: byTheme.get(t).sort((a, b) => (a.sc === "old") - (b.sc === "old")) });
  });
  M.themeOf = new Map(); M.themes.forEach(t => t.items.forEach(it => M.themeOf.set(it.id, t)));
  if (graph) {
    const li = new Map(M.lenses.map((l, i) => [l[0], i]));
    graph.edges.forEach(e => {
      if (e.relation === "applies_to" && li.has(e.target) && !M.cumulative) {
        if (!M.lensOf.has(e.source)) M.lensOf.set(e.source, new Set());
        M.lensOf.get(e.source).add(li.get(e.target));
        if (e.basis && !M.applyBasis.has(e.source)) M.applyBasis.set(e.source, stripChecked(e.basis));
      } else if (e.relation === "applies_to" && li.has(e.target)) {
        const cur = M.layerMin.get(e.source); const v = li.get(e.target);
        if (cur === undefined || v < cur) { M.layerMin.set(e.source, v); M.applyBasis.set(e.source, stripChecked(e.basis)); }
      } else if (e.relation !== "applies_to" && e.relation !== "issued_under" && M.byId.has(e.source) && M.byId.has(e.target)) {
        const add = (a, b, rel) => { if (!M.links.has(a)) M.links.set(a, []); if (!M.links.get(a).some(x => x.id === b)) M.links.get(a).push({ id: b, rel }); };
        add(e.source, e.target, e.relation); add(e.target, e.source, e.relation === "supersedes" ? "superseded_by" : e.relation === "migrated_from" ? "migrated_to" : e.relation);
      } else if (e.relation === "issued_under" && M.byId.has(e.source) && M.byId.has(e.target)) {
        const add = (a, b, rel) => { if (!M.links.has(a)) M.links.set(a, []); if (!M.links.get(a).some(x => x.id === b)) M.links.get(a).push({ id: b, rel }); };
        add(e.source, e.target, "issued_under");
      }
    });
  }
  if (defs) Object.entries(defs.instruments || {}).forEach(([id, arr]) => arr.forEach(d => M.defs.push({ id, ...d })));
  M.defsReady = !lazyDefs || !sec.data.definitions;
  if (gloss) M.gloss = gloss.terms || [];
  if (upd) { M.updates = (upd.updates || []).slice().sort((a, b) => String(b.date).localeCompare(String(a.date))); M.updMeta = upd.meta || {}; }
  buildIndex(M);
  return M;
}
/* defined terms fetched after first paint (home page): fills M.defs once */
function loadDefs(M) {
  if (M.defsReady) return Promise.resolve(M);
  return M._defsP || (M._defsP = getJSON(M.base + M.sec.data.definitions).then(defs => {
    Object.entries(defs.instruments || {}).forEach(([id, arr]) => arr.forEach(d => M.defs.push({ id, ...d }))); M.defsReady = true; return M;
  }).catch(() => { M.defsReady = true; return M; }));
}
/* applies to a layer: tagged to that layer or a lower one (SBR layers are cumulative), or not layer-specific */
function appliesAt(M, it, L) {
  if (it.sc === "old") return false;
  if (L < 0) return true;
  if (M.cumulative === false) { const s = M.lensOf.get(it.id); return !s || s.has(L); }
  const m = M.layerMin.get(it.id); return m === undefined || m <= L;
}
function layerNote(M, it) {
  if (M.cumulative === false) {
    const s = M.lensOf.get(it.id);
    return !s ? (M.sec.lensAll || "Applies generally") : s.size === M.lenses.length ? "All entity types" : [...s].sort().map(i => M.lenses[i][1]).join(", ");
  }
  const m = M.layerMin.get(it.id);
  return m === undefined ? "Not tied to a layer" : m === 0 ? "All layers" : `${LAYERS[m][1]} and above`;
}

/* ---------- search ---------- */
const STOP = new Set("a an and are as at be by can do does for from has have how i if in is it its may me must my no not of on or our shall should that the their there this to under us was we what when where which who whom why will with would you your about any into than then them they".split(" "));
const tok = s => (String(s).toLowerCase().match(/[a-z0-9₹%]+(?:[.'-][a-z0-9]+)*/g) || []);
const FIELDS = [["label", "Name", 6], ["title", "Full title", 3], ["concepts", "Key concepts", 4], ["obl", "Obligation", 3], ["time", "Timeline", 2.5], ["cons", "If breached", 2.5], ["applies", "Applies to", 2], ["excluded", "Excluded", 1.5], ["xrefs", "Related", 1], ["powers", "Powers", 1], ["consGen", "General consequences", .3], ["status", "Status", .8], ["repeals", "Repeals", .8], ["dept", "Department", .5]];
function buildIndex(M) {
  M.docs = M.items.map(it => {
    const lines = [];
    FIELDS.forEach(([f, lab, w]) => { const v = it[f]; (Array.isArray(v) ? v : v ? [v] : []).forEach(x => lines.push({ f, lab, w, txt: String(x), toks: tok(x) })); });
    return { it, lines };
  });
  const df = new Map();
  M.docs.forEach(d => { const s = new Set(); d.lines.forEach(l => l.toks.forEach(t => s.add(t))); s.forEach(t => df.set(t, (df.get(t) || 0) + 1)); });
  M.df = df; M.vocab = [...df.keys()];
}
function parseQuery(M, raw) {
  const q = String(raw || "").trim();
  const P = { raw: q, groups: [], para: null, gl: [] };
  const pm = q.match(/\b(?:para(?:graph)?|section|s\.)\s*([0-9]+[A-Z]?(?:\([0-9a-z]+\))*)/i);
  if (pm) P.para = pm[1].toLowerCase();
  const lq = " " + q.toLowerCase().replace(/[^a-z0-9₹% ]+/g, " ") + " ";
  const used = new Set();
  M.gloss.forEach(t => {
    const names = [t.term, t.full, ...(t.aka || [])].filter(Boolean);
    const hit = names.find(n => { const x = n.toLowerCase().replace(/[^a-z0-9₹% ]+/g, " ").trim(); return x.length > 1 && lq.includes(" " + x + " "); });
    if (hit && !["NBFC", "NBFI"].includes(t.term)) { P.gl.push(t); P.groups.push({ label: hit, alts: names.map(n => n.toLowerCase()) }); tok(hit).forEach(w => used.add(w)); }
  });
  // hyphens: "co-lending", "co lending" and "colending" find the same thing
  if (!M.dehy) { M.dehy = new Map(); M.vocab.forEach(v => { if (v.includes("-")) M.dehy.set(v.replace(/-/g, ""), v); }); }
  tok(q).forEach(w => { if (!STOP.has(w) && !used.has(w) && !(P.para && (w === P.para || /^(para|paragraph|section|s)$/.test(w)))) {
    const alts = [w]; if (w.includes("-")) alts.push(w.replace(/-/g, " "), w.replace(/-/g, "")); else if (M.dehy.has(w)) alts.push(M.dehy.get(w), M.dehy.get(w).replace(/-/g, " "));
    P.groups.push({ label: w, alts }); } });
  return P;
}
function wordsFor(M, alt) {
  // a phrase alt is matched as a phrase; single words also match by prefix (len>=4) and simple plural
  const ws = tok(alt); if (ws.length !== 1) return { phrase: alt.toLowerCase() };
  const w = ws[0], set = new Set([w, w + "s", w.replace(/s$/, "")]);
  if (w.length >= 4) M.vocab.forEach(v => { if (v.startsWith(w)) set.add(v); });
  return { words: set };
}
function rankDocs(M, P, opts = {}) {
  if (!P.groups.length && !P.para) return [];
  const N = M.docs.length, matchers = P.groups.map(g => g.alts.map(a => wordsFor(M, a)));
  const pw = tok(P.raw).flatMap(w => w.split(/[.'-]/)).filter(Boolean), phrase = pw.length > 1 ? new RegExp("(^|[^a-z0-9])" + pw.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s\\-–/,]+") + "(?:s|es)?($|[^a-z0-9])", "i") : null;   // a plural last word still counts as the phrase
  const idfs = P.groups.map((g, gi) => { let n = 0; M.docs.forEach(d => { if (d.lines.some(l => hitLine(l, matchers[gi]))) n++; }); return Math.log(1 + N / (1 + n)); });
  const out = [];
  M.docs.forEach(d => {
    if (opts.layer !== undefined && !appliesAt(M, d.it, opts.layer) && d.it.sc !== "old") return;
    let sc = 0, cov = 0; const hits = [];
    matchers.forEach((m, gi) => {
      let best = 0;
      d.lines.forEach(l => { if (hitLine(l, m)) { best += l.w; if (!hits.includes(l)) hits.push(l); } });
      if (best) { cov++; sc += idfs[gi] * Math.min(best, 12); }
    });
    if (P.para) d.lines.forEach(l => { if (new RegExp(`\\b(?:para|paras|s\\.|section)\\s*[^:]*\\b${P.para.replace(/[()]/g, "\\$&")}\\b`, "i").test(l.txt)) { sc += 6; if (!hits.includes(l)) hits.push(l); if (!P.groups.length) cov = 1; } });
    if (!sc) return;
    const G = Math.max(1, P.groups.length);
    sc *= Math.pow(Math.max(cov, P.para ? 1 : 0) / G, 1.5);
    if (d.it.sc === "old") sc *= 0.6;
    hits.sort((a, b) => b.w - a.w);
    // the words typed together, in that order, rank first
    let exact = false;
    if (phrase) { const ph = d.lines.filter(l => phrase.test(l.txt)); if (ph.length) { exact = true; sc *= 3; ph.forEach(l => { const k = hits.indexOf(l); if (k >= 0) hits.splice(k, 1); }); hits.unshift(...ph.sort((a, b) => b.w - a.w)); } }
    out.push({ it: d.it, sc, hits, full: exact || cov >= G, exact });
  });
  // when some instruments hold every word, leave out those that hold only some
  if (P.groups.length > 1 && out.some(o => o.full)) { const keep = out.filter(o => o.full); out.length = 0; out.push(...keep); }
  out.sort((a, b) => b.sc - a.sc);
  const top = out[0] ? out[0].sc : 1; out.forEach(o => o.rel = o.sc / top);
  return out;
}
function hitLine(l, ms) {
  const low = l.txt.toLowerCase();
  return ms.some(m => m.phrase ? low.includes(m.phrase) : l.toks.some(t => m.words.has(t)));
}
function matchDefs(M, P) {
  if (!P.groups.length) return [];
  const words = P.groups.map(g => g.alts);
  const out = [];
  M.defs.forEach(d => {
    const term = d.term.toLowerCase();
    // short words must match a whole word of the term ("co" never matches "committee")
    const tt = tok(term).flatMap(t => t.includes("-") ? [t, ...t.split("-")] : [t]);
    const ok = words.every(alts => alts.some(a => term.includes(a) || tok(a).every(w => tt.some(t => w.length < 5 ? t === w || t === w + "s" : t.startsWith(w.slice(0, Math.max(4, w.length - 1)))))));
    if (!ok) return;
    let sc = 10 - Math.min(8, Math.abs(tok(term).length - P.groups.length) * 2);
    if (/^same meaning|^as defined|has the meaning/i.test(d.def)) sc -= 4;
    const it = M.byId.get(d.id); if (it && it.sc === "old") sc -= 3;
    out.push({ d, it, sc });
  });
  return out.sort((a, b) => b.sc - a.sc);
}
function hl(txt, P) {
  let s = esc(txt);
  const ws = [...new Set([...(tok(P.raw).length > 1 ? [tok(P.raw).join(" ")] : []), ...P.groups.flatMap(g => g.alts)].filter(a => a.length > 2))].sort((a, b) => b.length - a.length).slice(0, 12);
  // whole words only for short terms ("npa" lights "NPAs", never "NPAR"); 5+ letters also light longer forms
  ws.forEach(w => { s = s.replace(new RegExp(`(^|[^\\w>])(${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/[ -]/g, "[\\s\\-–]+")}${w.length >= 5 ? "\\w*" : "(?:s|es)?"})(?![\\w])`, "gi"), "$1<mark>$2</mark>"); });
  return s;
}

/* ---------- whole-site search: prebuilt index over every full text and judgment (search/, built by tools/build_search.py) ---------- */
const SX = { root: "", meta: null, mp: null, vocab: null, common: null, bigCommon: null, shards: new Map(), texts: new Map(), cache: new Map() };
const SX_NAME = { rbi: "RBI", sebi: "SEBI", irdai: "IRDAI", fema: "FEMA", dpdp: "DPDP", ibc: "IBC", ifsc: "IFSC", nhb: "NHB", exchanges: "Stock exchanges", companies: "Companies Act", laws: "Other laws", judgments: "Judgments" };
const sxTok = s => (String(s).toLowerCase().match(/[a-z0-9₹%]+/g) || []);
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(str) { const b = new TextEncoder().encode(str); let c = 0xFFFFFFFF; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function sxLoad() {
  if (!SX.mp) SX.mp = fetch(SX.root + "search/meta.json").then(r => { if (!r.ok) throw 0; return r.json(); }).then(m => {
    SX.meta = m; SX.vocab = m.vocab.split(" "); SX.dfOf = new Map(SX.vocab.map((w, i) => [w, m.df[i]]));
    SX.common = new Set(m.common); SX.bigCommon = new Set(m.bigCommon); SX.avg = m.plen.reduce((a, b) => a + b, 0) / m.n; return m;
  }).catch(() => (SX.mp = null, null));
  return SX.mp;
}
function sxGet(map, url) { if (!map.has(url)) map.set(url, fetch(url).then(r => r.ok ? r.json() : null).catch(() => (map.delete(url), null))); return map.get(url); }
async function sxPost(term) {
  const sh = await sxGet(SX.shards, `${SX.root}search/p/${crc32(term) % SX.meta.shards}.json`);
  const s = sh && sh[term]; if (!s) return null;
  const out = new Map(); let id = 0;
  s.split(",").forEach(e => { const [d, n] = e.split(":"); id += parseInt(d, 36); out.set(id, n ? parseInt(n, 36) : 1); });
  return out;
}
async function sxPassage(i) { const per = SX.meta.textPer, t = await sxGet(SX.texts, `${SX.root}search/t/${Math.floor(i / per)}.json`); return t ? t[i % per] : null; }
function sxExpand(w) {
  // the word itself, simple plural/singular forms, and longer words that start with it (5+ letters)
  const V = SX.vocab, set = new Set();
  [w, w + "s", w + "es", w.replace(/s$/, ""), w.replace(/es$/, "")].forEach(x => { if (x && SX.dfOf.has(x)) set.add(x); });
  const pre = p => { let lo = 0, hi = V.length; while (lo < hi) { const m = (lo + hi) >> 1; if (V[m] < p) lo = m + 1; else hi = m; }
    for (let i = lo; i < V.length && V[i].startsWith(p) && set.size < 25; i++) set.add(V[i]); };
  if (w.length >= 5) pre(w);
  // a light stem, so "securitisation" also finds "securitised" and "retention" finds "retained"
  const sf = ["isation", "ization", "ations", "ation", "ised", "ized", "ising", "izing", "ions", "ion", "ings", "ing", "ers", "er", "ed", "es", "s"].find(x => w.endsWith(x) && w.length - x.length >= 5);
  if (sf) pre(w.slice(0, w.length - sf.length));
  return [...set];
}
function sxParse(raw) {
  const q = String(raw || "").trim();
  const quoted = [...q.matchAll(/["“”]([^"“”]+)["“”]/g)].map(m => sxTok(m[1])).filter(a => a.length > 1);
  /* a hyphenated term such as co-lending is one term: its parts must sit together wherever the texts have it so */
  const hyph = [...q.replace(/["“”][^"“”]+["“”]/g, " ").matchAll(/[A-Za-z0-9]+(?:[-‑–][A-Za-z0-9]+)+/g)].map(m => sxTok(m[0])).filter(a => a.length > 1);
  const all = sxTok(q), words = all.filter(w => !STOP.has(w));
  const terms = [...new Set(words.length ? words : all)];
  return { raw: q, all, terms, quoted, hyph, phrase: all.length > 1 ? all : null };
}
async function sxSearch(raw) {
  if (SX.cache.has(raw)) return SX.cache.get(raw);
  const m = await sxLoad(); if (!m) return null;
  const Q = sxParse(raw); if (!Q.terms.length) return null;
  const N = m.n, k1 = 1.2, b = .75, score = new Map(), cov = new Map();
  const groups = Q.terms.filter(t => !SX.common.has(t));
  const lists = await Promise.all(groups.map(async t => { const ws = sxExpand(t); const ps = await Promise.all(ws.map(w => sxPost(w).then(p => [w, p]))); return ps; }));
  lists.forEach(ps => {
    const tf = new Map(); ps.forEach(([w, p]) => { if (p) p.forEach((n, i) => tf.set(i, (tf.get(i) || 0) + (w === ps[0][0] ? n : n * .8))); });
    if (!tf.size) return;
    const idf = Math.log(1 + (N - tf.size + .5) / (tf.size + .5));
    tf.forEach((n, i) => { score.set(i, (score.get(i) || 0) + idf * n * (k1 + 1) / (n + k1 * (1 - b + b * m.plen[i] / SX.avg))); cov.set(i, (cov.get(i) || 0) + 1); });
  });
  // phrases: a passage holds the phrase when it holds every adjacent word pair of it
  const bigSets = async seq => { const pairs = []; for (let i = 0; i + 1 < seq.length; i++) { const k = seq[i] + " " + seq[i + 1]; if (!SX.bigCommon.has(k)) pairs.push(k); }
    if (!pairs.length) return null;
    const ps = await Promise.all(pairs.map(async (k, n) => { const a = await sxPost(k); if (n < pairs.length - 1 || /s$/.test(k)) return a;
      const b2 = await sxPost(k + "s"); if (!a) return b2; if (b2) b2.forEach((v, i) => a.set(i, v)); return a; }));  // last word may be plural
    if (ps.some(p => !p)) return new Set();
    ps.sort((x, y) => x.size - y.size); return new Set([...ps[0].keys()].filter(i => ps.every(p => p.has(i)))); };
  const req = await Promise.all(Q.quoted.map(bigSets));
  const phr = Q.phrase ? await bigSets(Q.phrase) : null;
  const G = Math.max(1, groups.length);
  let ids = [...score.keys()];
  req.forEach(s => { if (s) ids = ids.filter(i => s.has(i)); });
  if (phr) phr.forEach(i => { if (!score.has(i)) { score.set(i, 1); cov.set(i, G); ids.push(i); } });
  /* hyphenated terms narrow the results to passages that hold the parts side by side; if none does, the wider results stay */
  const hy = await Promise.all((Q.hyph || []).map(bigSets));
  hy.forEach(s => { if (!s || !s.size) return; const keep = ids.filter(i => s.has(i)); if (keep.length) ids = keep; });
  let full = ids.filter(i => cov.get(i) >= G || (phr && phr.has(i)));
  const partial = !full.length;
  if (!partial) ids = full;
  const pas = ids.map(i => { const exact = !!(phr && phr.has(i)); let sc = score.get(i) * Math.pow((cov.get(i) || 0) / G, 2) * (exact ? 3 : 1);
    const d = m.docs[m.pdoc[i]]; if (d[3]) sc *= .6; return { i, sc, exact, d: m.pdoc[i] }; }).sort((x, y) => y.sc - x.sc);
  const byDoc = new Map();
  pas.forEach(p => { let g = byDoc.get(p.d); if (!g) byDoc.set(p.d, g = { d: p.d, doc: m.docs[p.d], ps: [], sc: 0, exact: 0 }); g.ps.push(p); if (p.exact) g.exact++; });
  const docs = [...byDoc.values()].map(g => { g.sc = g.ps[0].sc + .15 * g.ps.slice(1, 6).reduce((a, p) => a + p.sc, 0); return g; }).sort((x, y) => y.sc - x.sc);
  const res = { Q, docs, n: pas.length, exactN: pas.filter(p => p.exact).length, partial };
  SX.cache.set(raw, res); return res;
}
const reEsc = w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/* the same forms the index search finds: whole word plus plural for short words, any ending for 5+ letters */
const sxWordPat = w => reEsc(w) + (w.length >= 5 ? "\\w*" : "(?:s|es)?");
function sxHl(txt, Q) {
  let s = esc(txt); const pats = [];
  if (Q.phrase) pats.push(Q.phrase.map(w => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("[\\s\\-–/,]+") + "\\w*");
  Q.quoted.forEach(a => pats.push(a.join("[\\s\\-–/,]+") + "\\w*"));
  // single words: a short word (under 5 letters, e.g. "co" in "co-lending") marks only as a whole word, so "company" is not lit
  Q.terms.filter(w => w.length > 1).sort((a, b) => b.length - a.length).forEach(w => pats.push(sxWordPat(w)));
  if (!pats.length) return s;
  return s.replace(new RegExp(`(^|[^\\w])(${pats.join("|")})(?![\\w])`, "gi"), "$1<mark>$2</mark>");
}
/* table text from PDFs: drop empty cells and runs of pipes so snippets read as prose */
const sxClean = t => String(t || "").replace(/\|(?:[ \t]*\|)+/g, "|").replace(/[ \t]*\|[ \t]*(?=\n|$)/g, "").replace(/(^|\n)[ \t]*\|[ \t]*/g, "$1").replace(/[ \t]*\|[ \t]*/g, " · ");
function sxSnippet(txt, Q, n = 300) {
  const low = txt.toLowerCase(); let at = -1;
  if (Q.phrase) { const re = new RegExp(Q.phrase.join("[\\s\\-–/,]+"), "i"); const mm = re.exec(txt); if (mm) at = mm.index; }
  if (at < 0) for (const w of Q.terms) { const j = low.search(new RegExp("\\b" + w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))); if (j >= 0 && (at < 0 || j < at)) at = j; }
  let a = Math.max(0, at - Math.round(n * .35)); if (a > 0) { const sp = txt.indexOf(" ", a); if (sp > 0 && sp - a < 30) a = sp + 1; }
  const s = sxClean(txt.slice(a, a + n)).replace(/\s+/g, " ").trim();
  return (a > 0 ? "…" : "") + s + (a + n < txt.length ? "…" : "");
}
function sxWhere(doc, chap, para) {
  if (doc[0] === "judgments") return [chap, para ? fmtDate(para) : ""].filter(Boolean).join(" · ");
  const id = doc[1], unit = /^ACT-/.test(id) ? "Section" : /^REG-/.test(id) ? "Regulation" : /^RULES-/.test(id) ? "Rule" : "Para";
  const p = String(para || "").replace(/\s*\(contd\.\)/, "");
  return [chap, p === "footnotes" ? "Footnotes" : p ? `${unit} ${p}` : ""].filter(Boolean).join(" · ");
}
function sxHref(root, doc, para) { const a = para && doc[0] !== "judgments" ? paraSlug(para) : ""; return doc[0] === "judgments" ? `${root}judgments/#j/${encodeURIComponent(doc[1])}` : `${root}${secPath(doc[0])}/#d/${encodeURIComponent(doc[1])}${a ? "/para-" + a : ""}`; }
/* For a phrase of 2+ words that no instrument summary holds, the full-text passages are the better answer: show them first */
function sxFirst(raw, docs) {
  const el = $("#sxres"); if (!el || tok(raw).length < 2 || (docs || []).some(d => d.exact)) return false;
  const pg = el.parentNode, tgt = pg && pg.querySelector("h3"); if (tgt) { tgt.before(el); el.style.margin = "18px 0 6px"; }
  return true;
}
/* Render whole-site full-text results into el.  opts: { root: "" | "../", here: section id or "", compact: bool } */
async function sxMount(el, raw, opts = {}) {
  if (!el) return;
  SX.root = opts.root || ""; const tokn = (el._sx = (el._sx || 0) + 1);
  el.innerHTML = `<div class="rhead"><b>Found in the full text</b><span>Searching the full text of the rules and judgments on this site…</span></div>`;
  const R = await sxSearch(raw); if (el._sx !== tokn) return;
  if (!R) { el.innerHTML = ""; return; }
  const Q = R.Q, here = opts.here || "", seen = new Set(R.docs.filter(g => g.doc[0] === here).map(g => g.doc[1]));
  /* a text cross-listed under RBI and its home section (DPDP Act, FEMA Act, NHB Act...) is tagged with its home section */
  const CANON = { "ACT-DPDP": "dpdp", "ACT-FEMA": "fema", "ACT-NHB": "nhb", "ACT-BUDS": "laws", "ACT-CICRA": "laws", "ACT-FRA": "laws", "ACT-IT": "laws", "ACT-PMLA": "laws", "ACT-PSS": "laws", "ACT-SARFAESI": "laws", "MD-DEP": "fema", "REG-FACTORS": "ifsc" };
  const ranked = [...R.docs].sort((a, b) => ((b.doc[0] === here) - (a.doc[0] === here)) || ((CANON[b.doc[1]] === b.doc[0]) - (CANON[a.doc[1]] === a.doc[0])));
  const docs = ranked.filter(g => g.doc[0] === here || (!seen.has(g.doc[1]) && seen.add(g.doc[1])));
  const mine = docs.filter(g => g.doc[0] === here), rest = docs.filter(g => g.doc[0] !== here);
  const lim = opts.compact ? 6 : 12, show = opts.compact ? docs.slice(0, lim) : [...mine.slice(0, lim), ...rest.slice(0, here ? 6 : lim)];
  if (opts.skipHere && !rest.length) { el.innerHTML = ""; return; }
  if (!R.docs.length) { el.innerHTML = `<div class="rhead"><b>Found in the full text</b> <span>No passage contains these words.</span></div>`; return; }
  const secCount = {}; R.docs.forEach(g => secCount[g.doc[0]] = (secCount[g.doc[0]] || 0) + g.ps.length);
  await Promise.all(show.map(g => sxPassage(g.ps[0].i))); if (el._sx !== tokn) return;
  { // the same text kept under two sections (e.g. the FDI direction under RBI and FEMA) shows once
    const seenT = new Set();
    const keep = []; for (const g of [...show].sort((a, b) => (b.doc[0] === here) - (a.doc[0] === here))) { const p = await sxPassage(g.ps[0].i), t = p ? p[3].slice(0, 400) : g.d; if (!seenT.has(t)) { seenT.add(t); keep.push(g); } }
    for (let k = show.length - 1; k >= 0; k--) if (!keep.includes(show[k])) show.splice(k, 1);
  }
  const item = async (g) => {
    const [, chap, para, txt] = await sxPassage(g.ps[0].i) || [0, "", "", ""];
    const more = g.ps.length - 1, d = g.doc;
    return `<div class="res sx" data-d="${g.d}"><a class="t" href="${sxHref(SX.root, d, para)}">${esc(d[2])}</a> ${d[3] ? '<span class="pill p-old">Superseded</span>' : ""}
      <div class="m">${SX_NAME[d[0]] || d[0]}<span class="sep"></span>${esc(sxWhere(d, chap, para))}${g.ps[0].exact ? '<span class="sep"></span>Exact phrase' : ""}</div>
      <div class="s">${sxHl(sxSnippet(txt, Q), Q)}</div>
      <div class="sxa"><button class="lnk" type="button" data-read="${g.ps[0].i}">Read passage</button>${more ? `<button class="lnk" type="button" data-more="${g.d}">${more} more passage${more > 1 ? "s" : ""} in this document</button>` : ""}</div></div>`;
  };
  const head = (t, extra) => opts.compact ? `<div class="rhead"><b>${t}</b><span>${extra}</span></div>` : `<h3 style="font-size:19px">${t}</h3><p class="tag" style="margin:4px 0 8px">${extra}</p>`;
  const summary = `${R.n} passage${R.n === 1 ? "" : "s"} in ${R.docs.length} document${R.docs.length === 1 ? "" : "s"}${R.exactN && Q.phrase ? ` · ${R.exactN} with the exact phrase` : ""}${R.partial ? " · no passage has every word, closest matches shown" : ""}`;
  let h = "";
  if (opts.compact) h = head(R.exactN && Q.phrase ? "The exact words, in the full text" : "Found in the full text", summary) + (await Promise.all(show.map(item))).join("");
  else {
    h = head("Found in the full text", summary);
    if (here) {
      const m1 = show.filter(g => g.doc[0] === here), r1 = show.filter(g => g.doc[0] !== here);
      if (opts.skipHere) h = head("Also in the regulations", `${rest.reduce((a, g) => a + g.ps.length, 0)} passages in ${rest.length} documents`);
      else h += m1.length ? `<div class="card sxc">${(await Promise.all(m1.map(item))).join("")}</div>` : `<p class="empty" style="padding:6px 0">Nothing in ${SX_NAME[here] || "this section"}'s full texts.</p>`;
      if (r1.length) {
        const others = Object.keys(secCount).filter(k => k !== here).map(k => `<a class="chip" href="${k === "judgments" ? SX.root + "judgments/" : SX.root + secPath(k) + "/"}#search/${encodeURIComponent(raw)}">${SX_NAME[k] || k} · ${secCount[k]}</a>`).join("");
        h += `${opts.skipHere ? "" : '<h3 style="font-size:17px;margin-top:20px">In other sections</h3>'}<div class="filter" style="margin:8px 0">${others}</div><div class="card sxc">${(await Promise.all(r1.map(item))).join("")}</div>`;
      }
    } else h += `<div class="card sxc">${(await Promise.all(show.map(item))).join("")}</div>`;
  }
  if (el._sx !== tokn) return;
  el.innerHTML = h;
  el.onclick = async e => {
    const rb = e.target.closest("[data-read]"), mb = e.target.closest("[data-more]");
    if (rb) {
      e.preventDefault(); e.stopPropagation();
      const box = rb.closest(".res"), open = box.querySelector(".sxp");
      if (open) { open.remove(); rb.textContent = "Read passage"; return; }
      const i = +rb.dataset.read, p = await sxPassage(i); if (!p) return; const d = SX.meta.docs[p[0]];
      const div = document.createElement("div"); div.className = "sxp";
      div.innerHTML = `<div class="m" style="margin-bottom:6px">${esc(sxWhere(d, p[1], p[2]))}</div><div class="sxt">${sxHl(sxClean(p[3]), Q)}</div><div class="sxa"><a class="lnk" href="${sxHref(SX.root, d, p[2])}">Open ${d[0] === "judgments" ? "the judgment summary" : "this " + unitFor(d[1]) + " on the instrument page"} →</a>${d[4] ? `<a class="lnk" href="${esc(d[4])}" target="_blank" rel="noopener">Official source ↗</a>` : ""}</div>`;
      rb.closest(".sxa").after(div); rb.textContent = "Close passage";
    } else if (mb) {
      e.preventDefault(); e.stopPropagation();
      const g = R.docs.find(x => x.d === +mb.dataset.more); if (!g) return;
      const extra = g.ps.slice(1, 13), ps = await Promise.all(extra.map(p => sxPassage(p.i)));
      const box = document.createElement("div"); box.className = "sxmore";
      box.innerHTML = ps.map((p, k) => p ? `<div class="sxm"><div class="m">${esc(sxWhere(g.doc, p[1], p[2]))}${extra[k].exact ? '<span class="sep"></span>Exact phrase' : ""}</div><div class="s">${sxHl(sxSnippet(p[3], Q, 240), Q)}</div><div class="sxa"><button class="lnk" type="button" data-read="${extra[k].i}">Read passage</button></div></div>` : "").join("") + (g.ps.length > 13 ? `<div class="m" style="padding:6px 0">and ${g.ps.length - 13} more</div>` : "");
      mb.closest(".sxa").after(box); mb.remove();
    }
  };
}

/* ---------- Counsel’s Clerk ---------- */
let FT = { state: "idle", p: null, chunks: [], idx: null, len: [], avg: 1 };
const FTS = {};
function loadFull(url) {
  url = url || "";
  FT = FTS[url] || (FTS[url] = { state: "idle", p: null, chunks: [], idx: null, len: [], avg: 1 });
  if (FT.p) return FT.p;
  if (!url) { FT.state = "none"; return (FT.p = Promise.resolve(false)); }
  const ft = FT;
  ft.state = "loading";
  ft.p = getJSON(url).then(j => {
    const FT = ft;
    FT.chunks = j.chunks || []; const idx = new Map(); let tot = 0;
    FT.chunks.forEach((c, i) => {
      const toks = tok(c[3]); FT.len[i] = toks.length; tot += toks.length;
      const tf = new Map(); toks.forEach(w => tf.set(w, (tf.get(w) || 0) + 1));
      tf.forEach((n, w) => { let a = idx.get(w); if (!a) idx.set(w, a = []); a.push(i, n); });
    });
    FT.idx = idx; FT.vocab = [...idx.keys()]; FT.avg = tot / Math.max(1, FT.chunks.length); FT.state = "ready"; return true;
  }).catch(() => { ft.state = "failed"; return false; });
  return ft.p;
}
function ftExtracts(M, P, boost) {
  if (FT.state !== "ready" || !P.groups.length) return [];
  const N = FT.chunks.length, k1 = 1.2, b = 0.75, score = new Float64Array(N), cov = new Uint8Array(N);
  P.groups.forEach(g => {
    const words = new Set();
    g.alts.forEach(a => tok(a).forEach(w => { if (w.length >= 5) FT.vocab.forEach(v => { if (v.startsWith(w)) words.add(v); }); else { words.add(w); words.add(w + "s"); } }));
    const tf = new Map();
    words.forEach(w => { const a = FT.idx.get(w); if (a) for (let i = 0; i < a.length; i += 2) tf.set(a[i], (tf.get(a[i]) || 0) + a[i + 1]); });
    if (!tf.size) return;
    const idf = Math.log(1 + (N - tf.size + .5) / (tf.size + .5));
    tf.forEach((n, i) => { score[i] += idf * n * (k1 + 1) / (n + k1 * (1 - b + b * FT.len[i] / FT.avg)); cov[i]++; });
  });
  const G = P.groups.length, hits = [];
  for (let i = 0; i < N; i++) if (score[i]) { let sc = score[i] * Math.pow(cov[i] / G, 2); if (boost.has(FT.chunks[i][0])) sc *= 1.25; if (FT.chunks[i][2] === "footnotes") sc *= .5; hits.push([sc, i]); }
  hits.sort((x, y) => y[0] - x[0]);
  let budget = 60000; const out = [];
  for (const [, i] of hits.slice(0, 30)) {
    const [id, chap, para, txt] = FT.chunks[i], lab = M.byId.has(id) ? M.byId.get(id).label : id;
    const e = `[${id}] FULL TEXT of ${lab}${chap ? `, ${chap}` : ""}${para && para !== "footnotes" ? `, ${/^ACT-/.test(id) ? "section" : /^REG-/.test(id) ? "regulation" : /^RULES-/.test(id) ? "rule" : "para"} ${para}` : ""}:\n${txt}`;
    if (e.length > budget) break; budget -= e.length; out.push(e);
  }
  return out;
}
function aiExtracts(M, P, docs) {
  const out = [];
  matchDefs(M, P).slice(0, 6).forEach(x => out.push(`[${x.d.id}] DEFINITION in ${x.it ? x.it.label : x.d.id}${x.it && x.it.sc === "old" ? " [SUPERSEDED]" : ""}, ${x.d.para}${x.d.scope ? ` (applies: ${x.d.scope})` : ""}: "${x.d.term}" — ${x.d.def}`));
  P.gl.slice(0, 2).forEach(t => out.push(`[GLOSSARY ${t.term}] ${t.full || ""}: ${t.def}`));
  docs.slice(0, 5).forEach(d => {
    const lines = d.hits.filter(x => x.lab !== "Name").slice(0, docs.length <= 2 ? 12 : 6).map(x => `- ${x.lab}: ${x.txt.slice(0, 300)}`);
    out.push(`[${d.it.id}] ${d.it.label}${d.it.title && d.it.title !== d.it.label ? ` (${d.it.title})` : ""}${d.it.sc === "old" ? " [SUPERSEDED]" : ""}\n${lines.join("\n")}`);
  });
  return out;
}
const Judge = { M: null, endpoint: "", fulltext: "", link: id => "#d/" + id, scope: "", section: "rbi", docs: "the Directions", judUrl: "", judLink: null, pick: null,
  intro: "Put your question on RBI regulation of NBFCs and I shall answer from the Directions on this site, citing the paragraph. Check what I say.",
  tries: [["Is the term project finance defined?", "Is project finance defined?"], ["What is the LTV limit for gold loans?", "LTV for gold loans"], ["Who is a wilful defaulter?", "Who is a wilful defaulter?"]],
  placeholder: "Ask a question, e.g. When must an NBFC report fraud?" };
function judgeMsg(role, html) { const log = $("#jlog"), el = document.createElement("div"); el.className = "jmsg " + role; el.innerHTML = html; log.appendChild(el); log.scrollTop = log.scrollHeight; return el; }
function openJudge(prefill) {
  const w = $("#judge"); if (!w) return;   /* the full text is fetched when the visitor starts typing, not when the panel opens */
  w.hidden = false; $("#jfab").setAttribute("aria-expanded", "true"); $("#jfab").classList.add("open");
  const t = $("#jq"); if (prefill) t.value = prefill; setTimeout(() => t.focus(), 30);
}
function closeJudge() {
  const w = $("#judge"); if (!w) return; const inside = w.contains(document.activeElement);
  w.hidden = true; $("#jfab").setAttribute("aria-expanded", "false"); $("#jfab").classList.remove("open");
  if (inside) $("#jfab").focus();   /* keyboard focus goes back to the button that opened the panel */
}
/* a rule tag in an answer: [MD-KYC] or [MD-KYC, para 42(1)]; the second form links to that paragraph */
const AI_TAG = /\[([A-Z][A-Z0-9]*(?:-[A-Z0-9]+)+)(?:,?\s+(paras?|paragraphs?|sections?|regulations?|rules?|clauses?|reg\.|sec\.|s\.)\s*([^\[\]]{1,40}))?\]/g;
const aiParaHref = (id, para) => { const first = (String(para).match(/^[0-9A-Za-z]+(?:\([0-9A-Za-z]+\))*/) || [""])[0], slug = paraSlug(first || para); return Judge.link(id) + (slug ? "/para-" + slug : ""); };
/* every rule or ruling the answer cites, in order, once each, with its full name */
function aiUsed(t) {
  const M = Judge.M, out = [], seen = new Set();
  String(t).replace(AI_TAG, (m, id) => {
    if (seen.has(id)) return m; seen.add(id);
    if (M && M.byId.has(id)) { const it = M.byId.get(id); out.push({ id, href: Judge.link(id), label: it.title || it.label }); }
    else if (/^JUD-/.test(id) && Judge.judLink && JUD.byId && JUD.byId.has(id.slice(4))) { const x = JUD.byId.get(id.slice(4)); out.push({ id, href: Judge.judLink(id.slice(4)), label: x.title || x.short }); }
    return m;
  });
  return out.slice(0, 8);
}
function aiFormat(t) {
  const M = Judge.M;
  /* lines starting "- " become a list; the rest of the paragraph keeps its line breaks */
  const lists = h => { const parts = h.split("<br>"); if (!parts.some(x => /^- /.test(x))) return h;
    const head = [], items = []; parts.forEach(x => /^- /.test(x) ? items.push(x.slice(2)) : items.length ? items[items.length - 1] += " " + x : head.push(x));
    return head.join("<br>") + `</p><ul class="jul">${items.map(i => `<li>${i}</li>`).join("")}</ul><p>`; };
  return esc(t).split(/\n{2,}/).map(par => `<p>${lists(par.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>")).replace(AI_TAG, (m, id, unit, para) => M && M.byId.has(id) ? `<a class="lnk" href="${para ? aiParaHref(id, para) : Judge.link(id)}" title="${id}">${esc(trunc(M.byId.get(id).label, 48))}${para ? `, ${unit} ${para.trim()}` : ""}</a>` : /^JUD-/.test(id) && Judge.judLink && JUD.byId && JUD.byId.has(id.slice(4)) ? `<a class="lnk" href="${Judge.judLink(id.slice(4))}">${esc(JUD.byId.get(id.slice(4)).short)}</a>` : m)}</p>`).join("");
}
/* key judgments: the rulings that best match a question go to the assistant with any regulator's texts */
const JUD = { p: null, list: [], byId: null, df: new Map() };
const COURT_Q = /\b(judg[e]?ments?|court|courts|ruling|rulings|held|holds|case law|precedent|tribunal|nclat|sat)\b/i;
const jstem = w => w.length > 4 ? w.replace(/(ies|es|s)$/, "") : w;
function loadJud(url) {
  if (JUD.p || !url) return JUD.p || Promise.resolve(false);
  return (JUD.p = getJSON(url).then(d => {
    JUD.list = (d.judgments || []).map(j => {
      const txt = [j.title, j.topic, j.issue, ...(j.holding || []), ...(j.impact || []), ...(j.statutes || [])].join(" ");
      const set = new Set(tok(txt).map(jstem));
      return { j, set, title: new Set(tok(j.title + " " + j.topic).map(jstem)) };
    });
    JUD.list.forEach(x => x.set.forEach(w => JUD.df.set(w, (JUD.df.get(w) || 0) + 1)));
    JUD.byId = new Map(JUD.list.map(x => [x.j.id, Object.assign({ short: x.j.title.split(/ v\.? /)[0].slice(0, 40) }, x.j)]));
    return true;
  }).catch(() => false));
}
function judExtracts(raw, all) {
  if (!JUD.list.length) return [];
  const qs = [...new Set(tok(raw).filter(w => w.length > 2 && !STOP.has(w) && !/^(judg[e]?ments?|court|courts|ruling|rulings|held|case|law|supreme|high|india|indian)$/.test(w)).map(jstem))];
  if (!qs.length) return [];
  const N = JUD.list.length, asked = all || COURT_Q.test(raw);
  const out = [];
  JUD.list.forEach(x => {
    let sc = 0, cov = 0;
    qs.forEach(w => { if (x.set.has(w)) { cov++; sc += Math.log(1 + N / (JUD.df.get(w) || 1)) * (x.title.has(w) ? 1.6 : 1); } });
    const need = asked ? 0.5 : 0.75;
    if (cov >= Math.min(2, qs.length) && cov / qs.length >= need) out.push([sc * cov / qs.length, x.j]);
  });
  out.sort((a, b) => b[0] - a[0]);
  return out.slice(0, asked ? 4 : 2).map(([, j]) => `[JUD-${j.id}] JUDGMENT of the ${j.court}, ${j.title}, ${j.date}${j.neutral_citation ? `, ${j.neutral_citation}` : ""}${j.report_citation ? `, ${j.report_citation}` : ""}${j.status_note ? ` (status: ${j.status_note})` : ""}
Question: ${j.issue}
Held: ${(j.holding || []).join(" ")}
What it means: ${(j.impact || []).join(" ")}`.slice(0, 3200));
}
async function askJudge() {
  const t = $("#jq"), raw = t.value.trim(), btn = $("#jsend");
  if (raw.length < 3 || btn.disabled) return;
  if (!askJudge.force) {
    const fq = await faqMatch(raw);
    if (fq) {
      t.value = ""; const asked = judgeMsg("me", esc(raw));
      judgeMsg("bot faq", `<p class="jfaq">Common question: <b>${esc(fq.q)}</b></p>${faqAnswerHTML(fq)}<p><button class="lnk" type="button" data-askanyway="${esc(raw)}">Not quite your question? Ask Counsel’s Clerk</button></p>`);
      judgeShowStart(asked); return;
    }
  }
  askJudge.force = false;
  if (Judge.pick) Object.assign(Judge, Judge.pick(raw));
  const M = Judge.M;
  t.value = ""; const asked = judgeMsg("me", esc(raw));
  const wait = judgeMsg("bot thinking", `<span class="dots"><i></i><i></i><i></i></span> <span class="jprog">Step 1 of 3: finding the relevant texts…</span>`);
  const prog = t => { const e = wait.querySelector(".jprog"); if (e) e.textContent = t; };
  const progT = setTimeout(() => prog("Step 3 of 3: Counsel’s Clerk is drafting the answer. This can take 15–20 seconds…"), 6000);
  btn.disabled = true;
  try {
    let ext = [], docs = [];
    if (M) {
      const P = parseQuery(M, raw); docs = rankDocs(M, P);
      await loadFull(Judge.fulltext);
      const boost = new Set(docs.slice(0, 5).map(d => d.it.id)); matchDefs(M, P).forEach(x => boost.add(x.d.id));
      prog(`Step 2 of 3: reading ${Judge.docs}…`);
      ext = [...ftExtracts(M, P, boost), ...aiExtracts(M, P, docs)];
    }
    if (Judge.judUrl) { await loadJud(Judge.judUrl); const js = judExtracts(raw, Judge.section === "jud"); if (js.length) ext = Judge.section === "jud" ? [...js, ...ext] : [...ext.slice(0, 12), ...js, ...ext.slice(12, 40)]; }
    const post = x => fetch(Judge.endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ question: raw.slice(0, 500), extracts: x, section: Judge.section }) });
    prog("Step 3 of 3: Counsel’s Clerk is drafting the answer. This can take 15–20 seconds…");
    let r = await post(ext);
    if (r.status === 413) { const small = []; let room = 14000; for (const x of ext) { const y = x.slice(0, 1800); if (y.length > room) break; small.push(y); room -= y.length; } r = await post(small.slice(0, 8)); }
    const j = await r.json().catch(() => ({}));
    clearTimeout(progT); wait.classList.remove("thinking");
    const used = j.answer ? aiUsed(j.answer) : [], usedIds = new Set(used.map(u => u.id));
    /* further reading only where it shares a subject with the rules the answer used (or, with none cited, where it matches the question closely) */
    const themes = new Set(used.map(u => M && M.byId.get(u.id)).filter(Boolean).map(it => it.theme));
    const more = docs.filter(d => !usedIds.has(d.it.id) && (themes.size ? themes.has(d.it.theme) : d.rel >= 0.6)).slice(0, 3).map(d => `<a class="lnk" href="${Judge.link(d.it.id)}">${esc(trunc(d.it.label, 40))}</a>`).join(" · ");
    const usedHtml = used.length ? `<div class="jused"><p class="jsrc"><b>Rules used in this answer</b></p><ul>${used.map(u => `<li><a class="lnk" href="${u.href}">${esc(u.label)}</a></li>`).join("")}</ul></div>` : "";
    if (j.answer) wait._ans = `Question: ${raw}\n\n${String(j.answer).replace(/\*\*/g, "").replace(AI_TAG, (m, id, unit, para) => { const it = M && M.byId.get(id); return it ? `${it.title || it.label}${para ? `, ${unit} ${para.trim()}` : ""}` : m; })}\n\nFrom Counsel’s Clerk, the AI assistant on The Geeky Lawyer. AI-generated answers can be wrong: check the official text. ${location.origin + location.pathname}`;
    const acts = `<p class="jsrc jact"><button class="lnk" type="button" data-jcopy>Copy answer with citations</button> · <a class="lnk" href="${HUB_ROOT}feedback/?type=error&amp;from=${encodeURIComponent(location.pathname + location.hash)}">Report a wrong answer</a></p>`;
    const follow = j.answer ? `<p class="jsrc">Follow up: ${["What are the timelines or deadlines?", "Who exactly does this apply to?", "What happens if we do not comply?"].map(q => `<button class="lnk" type="button" data-try="${esc(q + " (about: " + raw.slice(0, 120) + ")")}">${esc(q)}</button>`).join(" · ")}</p>` : "";
    wait.innerHTML = j.answer ? aiFormat(j.answer) + usedHtml + (more ? `<p class="jsrc">Read further: ${more}</p>` : "") + follow + acts : `<p>${esc(j.error || "Counsel’s Clerk is not available right now. Please try again later, or use the search box.")}</p>`;
  } catch (e) {
    clearTimeout(progT); wait.classList.remove("thinking");
    wait.innerHTML = `<p>Counsel’s Clerk could not be reached. Please check your connection, or use the search box.</p>`;
  }
  btn.disabled = false; judgeShowStart(asked);
}
/* bring the question to the top of the panel so a long answer is read from its start */
function judgeShowStart(el) { const log = $("#jlog"); if (!log || !el) return; log.scrollTop += el.getBoundingClientRect().top - log.getBoundingClientRect().top - 8; }
function initJudge(opts) {
  Object.assign(Judge, opts);
  if (!Judge.endpoint || $("#jfab")) return;
  const fab = document.createElement("button");
  fab.id = "jfab"; fab.type = "button"; fab.setAttribute("aria-controls", "judge"); fab.setAttribute("aria-expanded", "false");
  fab.setAttribute("aria-label", "Ask Counsel’s Clerk, the AI assistant"); fab.title = "Ask Counsel’s Clerk";
  fab.innerHTML = `${JUDGE_SVG}<span class="jtag">Ask Counsel’s Clerk</span>`;
  if (opts.wide) { fab.classList.add("wide"); const narrow = () => { if (scrollY > 120) { fab.classList.remove("wide"); removeEventListener("scroll", narrow); } }; addEventListener("scroll", narrow, { passive: true }); }
  const w = document.createElement("section");
  w.id = "judge"; w.hidden = true; w.setAttribute("role", "dialog"); w.setAttribute("aria-label", "Counsel’s Clerk");
  w.innerHTML = `<header>${JUDGE_SVG}<div><b>Counsel’s Clerk</b><span id="jscope">${esc(Judge.scope || "Answers from the texts on this site, across regulators")}</span></div><button class="iconbtn" id="jmax" type="button" aria-label="Enlarge chat window" title="Enlarge">${I.grow}</button><button class="iconbtn" id="jclose" type="button" aria-label="Close">✕</button></header>
  <div id="jlog" aria-live="polite"><div class="jmsg bot"><p><b>Order, order!</b> I am Counsel’s Clerk. ${esc(Judge.intro)}</p><p class="jtry">Try: ${Judge.tries.map(([q, t]) => `<button class="lnk" data-try="${esc(q)}">${esc(t)}</button>`).join(" · ")}</p></div></div>
  <form id="jform"><label class="sr" for="jq">Your question</label><textarea id="jq" rows="2" maxlength="500" placeholder="${esc(Judge.placeholder)}"></textarea><button id="jsend" type="submit" aria-label="Ask">${I.gavel}</button></form><p class="jconf">Please do not type client names or confidential details. Questions are sent to an AI service to be answered.</p>
  <p class="jdisc">AI-generated answers can be wrong. Not legal advice: read the official text. Each question is answered on its own.</p>`;
  document.body.appendChild(w); document.body.appendChild(fab);
  fab.addEventListener("click", () => w.hidden ? openJudge() : closeJudge());
  $("#jclose").addEventListener("click", closeJudge);
  const setMax = on => { w.classList.toggle("max", on); const b = $("#jmax"); b.innerHTML = on ? I.shrink : I.grow; b.title = on ? "Shrink" : "Enlarge"; b.setAttribute("aria-label", on ? "Shrink chat window" : "Enlarge chat window"); try { localStorage.setItem("hub.jmax", on ? "1" : ""); } catch (e) {} };
  try { if (localStorage.getItem("hub.jmax")) setMax(true); } catch (e) {}
  $("#jmax").addEventListener("click", () => setMax(!w.classList.contains("max")));
  $("#jform").addEventListener("submit", e => { e.preventDefault(); askJudge(); });
  $("#jq").addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); askJudge(); } });
  w.addEventListener("keydown", e => {
    if (e.key === "Escape") { closeJudge(); return; }
    if (e.key !== "Tab") return;   /* Tab stays inside the open panel; Escape or the close button leaves it */
    const f = $$("button, a[href], textarea, input", w).filter(x => !x.disabled && x.getClientRects().length); if (!f.length) return;
    const first = f[0], last = f[f.length - 1], at = document.activeElement;
    if (e.shiftKey && at === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  });
  $("#jq").addEventListener("input", () => loadFull(Judge.fulltext), { once: true });
  document.documentElement.classList.add("hasclerk");
  w.addEventListener("click", e => {
    const jc = e.target.closest("[data-jcopy]"); if (jc) { const msg = jc.closest(".jmsg"); if (msg && msg._ans) hubCopy(msg._ans, "Answer copied"); return; }
    const tr = e.target.closest("[data-try]"); if (tr) { $("#jq").value = tr.dataset.try; askJudge(); return; }
    const aa = e.target.closest("[data-askanyway]"); if (aa) { $("#jq").value = aa.dataset.askanyway; askJudge.force = true; aa.closest("p").remove(); askJudge(); return; }
    if (e.target.closest("a.lnk") && innerWidth < 700) closeJudge();
  });
}

/* count-up animation for stat numbers */
function countUp(el, to, ms = 900) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) { el.textContent = to.toLocaleString("en-IN"); return; }
  const t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / ms), v = Math.round(to * (1 - Math.pow(1 - k, 3))); el.textContent = v.toLocaleString("en-IN"); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* section pages: compact header on inner tabs; fade + scroll for tab strips that do not fit */
/* header: when every link no longer fits beside the site name, use the menu button at any width */
function fitNav() {
  const h = document.documentElement, top = $("#top");
  if (!top || !$("#navl")) return;
  h.classList.remove("navfold", "nosrch");
  if (innerWidth <= 860) return;
  const over = () => top.scrollWidth > top.clientWidth + 1 || [...top.children].some(c => c.offsetTop > 30);
  if (over()) h.classList.add("nosrch");
  if (over()) h.classList.add("navfold");
}
addEventListener("resize", fitNav);

/* chips whose text runs to more than one line become rounded boxes, so the text stays inside the border */
function chipShape() {
  document.querySelectorAll(".chip").forEach(c => {
    c.classList.remove("ml");
    const r = document.createRange(); r.selectNodeContents(c);
    const tops = new Set([...r.getClientRects()].filter(x => x.width > 2).map(x => Math.round(x.top / 4)));
    if (tops.size > 1) c.classList.add("ml");
  });
}
let chipT = 0;
const chipLater = () => { clearTimeout(chipT); chipT = setTimeout(chipShape, 80); };
new MutationObserver(m => { if (m.some(r => r.addedNodes.length && !(r.target.classList && r.target.classList.contains("chip")))) chipLater(); }).observe(document.documentElement, { childList: true, subtree: true });
addEventListener("resize", chipLater);

function hubTabState() {
  const seg = decodeURIComponent((location.hash || "").replace(/^#/, "").split("/")[0]);
  document.body.classList.toggle("inner", !!seg);
  /* instrument pages: name the browser tab after the instrument */
  if (!hubTabState.base) hubTabState.base = document.title;
  if (seg === "d" && document.querySelector(".tabs")) { const h = document.querySelector("#view h1"); document.title = h ? h.textContent.trim() + " · " + hubTabState.base : hubTabState.base; }
  else if (document.querySelector(".tabs") && !/^#j\//.test(location.hash)) document.title = hubTabState.base;
  /* one page heading at a time: while an instrument or judgment is open its title is the heading, and the section name steps down a level */
  const sh = document.querySelector("#head h1"), vh = document.querySelector("#view h1");
  if (sh) { if (vh) { sh.setAttribute("role", "heading"); sh.setAttribute("aria-level", "2"); } else { sh.removeAttribute("role"); sh.removeAttribute("aria-level"); } }
  document.querySelectorAll(".tabs").forEach(t => {
    const on = t.querySelector("a.on"); if (on) { const l = on.offsetLeft - t.offsetLeft, r = l + on.offsetWidth; if (l < t.scrollLeft || r > t.scrollLeft + t.clientWidth) t.scrollLeft = Math.max(0, l - 24); }
    hubFade(t);
  });
  document.querySelectorAll(".itabs").forEach(hubFade);
}
/* a tab strip that scrolls sideways fades at the edge where more tabs wait, and only there */
function hubFade(t) {
  const fit = () => { t.classList.toggle("fl", t.scrollLeft > 4); t.classList.toggle("fr", t.scrollLeft + t.clientWidth < t.scrollWidth - 4); };
  if (!t.dataset.fade) { t.dataset.fade = 1; t.addEventListener("scroll", fit, { passive: true }); }
  fit();
  /* instrument tabs can run to two rows on wide screens: headings below must land clear of the strip */
  if (t.classList.contains("itabs")) document.documentElement.style.setProperty("--itabsh", t.offsetHeight + "px");
}
addEventListener("resize", () => document.querySelectorAll(".tabs, .itabs").forEach(hubFade));
addEventListener("hashchange", () => setTimeout(hubTabState, 60));
addEventListener("resize", () => hubTabState());
addEventListener("load", () => setTimeout(hubTabState, 300));
new MutationObserver((m, o) => { if (document.querySelector(".tabs")) { o.disconnect(); setTimeout(hubTabState, 60); } }).observe(document.documentElement, { childList: true, subtree: true });

/* ---------- hub extras: full text with paragraph links, citations, print, watchlist, versions, common questions ---------- */
const HUB_ROOT = (() => { try { const s = [...document.scripts].map(x => x.src).find(x => /assets\/hub\.js/.test(x)); return s ? s.replace(/assets\/hub\.js.*$/, "") : ""; } catch (e) { return ""; } })();
const SEC_PATH = { laws: "other-laws", jud: "judgments", judgments: "judgments" };
const secPath = id => SEC_PATH[id] || id;
Object.assign(I, {
  star: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
  starOn: '<svg width="17" height="17" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/></svg>',
  link: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/></svg>',
  quote: '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M5 18c-1-1-1.5-2.2-1.5-3.8 0-3 1.8-5.7 4.8-7.2l.8 1.2C7.2 9.3 6.4 10.6 6.3 12c.3-.1.6-.1.9-.1 1.6 0 2.8 1.2 2.8 2.9S8.7 18 7 18zm9 0c-1-1-1.5-2.2-1.5-3.8 0-3 1.8-5.7 4.8-7.2l.8 1.2c-1.9 1.1-2.7 2.4-2.8 3.8.3-.1.6-.1.9-.1 1.6 0 2.8 1.2 2.8 2.9S17.7 18 16 18z"/></svg>',
  print: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M7 8V3.5h10V8"/><rect x="3.5" y="8" width="17" height="8" rx="2"/><path d="M7 13.5h10v7H7z"/></svg>',
  rss: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M5 11a8 8 0 0 1 8 8M5 5a14 14 0 0 1 14 14"/><circle cx="6" cy="18" r="1.4" fill="currentColor"/></svg>',
  diff: '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 3v12M12 9H6M18 21V9M18 15h-6"/><circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/></svg>',
});

/* copy to clipboard with a small confirmation */
function hubToast(msg) {
  let t = $("#hubtoast"); if (!t) { t = document.createElement("div"); t.id = "hubtoast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("on"); clearTimeout(hubToast.t); hubToast.t = setTimeout(() => t.classList.remove("on"), 2200);
}
async function hubCopy(text, msg) {
  try { await navigator.clipboard.writeText(text); }
  catch (e) { const ta = document.createElement("textarea"); ta.value = text; ta.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch (e2) {} ta.remove(); }
  hubToast(msg || "Copied");
}

/* paragraph labels → stable anchors: "12 (contd.)" → para-12, "4, 5" → para-4 */
function paraSlug(p) { p = String(p || "").replace(/\s*\(contd\.\)\s*/i, "").split(",")[0].trim(); return p ? p.replace(/[^A-Za-z0-9]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase() : ""; }
function unitFor(id, type) { return /^ACT-/.test(id) || type === "Act" ? "section" : /^RULES-/.test(id) || /\bRules\b/.test(type || "") ? "rule" : /^REG-/.test(id) || /Regulations?\b/.test(type || "") ? "regulation" : "para"; }
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
function unitLabel(unit, label) {
  if (!label) return ""; if (label === "footnotes") return "Footnotes";
  return (/[,–-]/.test(label) && !/^\d+[A-Z]?$/.test(label) ? unit + "s " : unit + " ") + label;
}

/* one instrument's full text, from the search index's passage files */
const HX = { docs: null, t: new Map(), changes: null, versions: null, faq: null };
async function hubDocChunks(key) {
  if (!HX.docs) HX.docs = getJSON(HUB_ROOT + "search/docs.json").catch(() => null);
  const d = await HX.docs; if (!d) return null;
  const runs = d.docs[key]; if (!runs) return [];
  const per = d.textPer, files = new Set(); runs.forEach(([a, b]) => { for (let i = a; i < b; i++) files.add(Math.floor(i / per)); });
  const got = {};
  await Promise.all([...files].map(async f => { if (!HX.t.has(f)) HX.t.set(f, getJSON(HUB_ROOT + "search/t/" + f + ".json").catch(() => null)); got[f] = await HX.t.get(f); }));
  const out = []; runs.forEach(([a, b]) => { for (let i = a; i < b; i++) { const p = (got[Math.floor(i / per)] || [])[i % per]; if (p) out.push([p[1], p[2], p[3]]); } });
  return out;
}
/* merge "(contd.)" pieces into one paragraph and give every paragraph a unique anchor */
function hubParas(chunks) {
  const out = [], seen = {}; let cur = null;
  (chunks || []).forEach(([chap, para, txt]) => {
    const contd = /\(contd\.\)/i.test(para || ""), label = String(para || "").replace(/\s*\(contd\.\)\s*/i, "").trim();
    if (contd && cur && cur.label === label) { cur.text += "\n" + txt; return; }
    const base = paraSlug(label) || "intro", n = (seen[base] = (seen[base] || 0) + 1);
    cur = { chap: chap || "", label, slug: n > 1 ? base + "-" + n : base, text: txt || "", alts: [] }; out.push(cur);
    /* "50, 51": para-51 must reach this block too */
    label.split(",").slice(1).map(x => paraSlug(x)).filter(x => x && !seen[x]).forEach(x => { seen[x] = 1; cur.alts.push(x); });
  });
  return out;
}

/* ---- watchlist (kept only in this browser) ---- */
const Watch = {
  all() { try { return JSON.parse(store.get("watch", "{}")) || {}; } catch (e) { return {}; } },
  save(w) { store.set("watch", JSON.stringify(w)); hubWatchBadge(); },
  has(k) { return !!this.all()[k]; },
  toggle(k, info) { const w = this.all(); if (w[k]) delete w[k]; else w[k] = Object.assign({ added: new Date().toISOString().slice(0, 10) }, info); this.save(w); return !!w[k]; },
  seen(k, date) { const w = this.all(); if (w[k] && date && (w[k].seen || "") < date) { w[k].seen = date; this.save(w); } },
};
/* saved entity profiles (entity builder): kept in this browser only. Each: { id, name, sel: [attr ids], added } */
const Profiles = {
  all() { try { const a = JSON.parse(store.get("profiles", "[]")); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
  save(a) { store.set("profiles", JSON.stringify(a.slice(0, 10))); },
  add(name, sel) { const a = this.all().filter(p => p.name !== name); if (a.length >= 10) return null; a.push({ id: Date.now().toString(36), name, sel: [...sel], added: new Date().toISOString().slice(0, 10) }); this.save(a); return a; },
  drop(id) { this.save(this.all().filter(p => p.id !== id)); },
  get(id) { return this.all().find(p => p.id === id); },
  /* the home page's "I am a" lens closest to a profile: RBI layer for NBFCs and HFCs, else listing, insurance or IFSC */
  lens(p) {
    const s = new Set(p.sel || []), L = { bl: 0, ml: 1, ul: 2, tl: 3 }, rbiType = ["icc", "hfc", "cic", "mfi", "factor", "ifc", "idf", "p2p", "aa"].some(x => s.has(x));
    const lay = Object.keys(L).find(x => s.has(x));
    if (rbiType) return lay ? String(L[lay]) : "-1";
    if (s.has("eq")) return "s0"; if (s.has("debt") || s.has("cp")) return "s1"; if (s.has("ca")) return "i2"; if (s.has("ifsc")) return "g1";
    return "-1";
  },
};
/* ---- research collections (kept only in this browser) ----
   Coll.all() = [{ id, name, created, items: [{ key, sec, id, slug, lab, title, text, h, url, official, cite, added, note }] }] */
I.bookmark = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 3h12v18l-6-4-6 4z"/><path d="M12 7v6M9 10h6"/></svg>';
const textHash = s => { let h = 5381; const t = String(s || "").replace(/\s+/g, " ").trim(); for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) >>> 0; return h.toString(36); };
const Coll = {
  all() { try { const a = JSON.parse(store.get("collections", "[]")); return Array.isArray(a) ? a : []; } catch (e) { return []; } },
  save(a) { store.set("collections", JSON.stringify(a)); },
  make(name) { const a = this.all(), c = { id: Date.now().toString(36), name: String(name).slice(0, 80), created: new Date().toISOString().slice(0, 10), items: [] }; a.push(c); this.save(a); return c; },
  addTo(cid, item) { const a = this.all(), c = a.find(x => x.id === cid); if (!c) return false; if (!c.items.some(x => x.key === item.key && x.slug === item.slug)) c.items.push(item); this.save(a); return true; },
};
/* a small menu under the button: pick a collection or start one */
function hubCollect(btn, item) {
  const old = $("#cpop"); if (old) { old.remove(); if (old._for === btn) return; }
  const pop = document.createElement("div"); pop.id = "cpop"; pop.className = "cpop"; pop._for = btn; pop.setAttribute("role", "dialog"); pop.setAttribute("aria-label", "Add to a collection");
  const draw = () => {
    const cs = Coll.all();
    pop.innerHTML = `<div class="hk" style="margin:0 0 6px">Add ${item.slug ? esc(item.lab || "this part") : "this document"} to</div>${cs.map(c => `<button type="button" class="cpi" data-cid="${esc(c.id)}">${esc(c.name)} <span class="tag">${c.items.length}</span></button>`).join("")}
      <form class="cpn"><label class="sr" for="cpname">New collection</label><input id="cpname" maxlength="80" placeholder="New collection, e.g. Co-lending tie-up"><button type="submit" class="btn g sm">Add</button></form>
      <a class="lnk" style="font-size:12.5px" href="${HUB_ROOT}collections/">Open my collections</a>`;
  };
  draw();
  document.body.appendChild(pop);
  const r = btn.getBoundingClientRect(); pop.style.top = (scrollY + r.bottom + 6) + "px"; pop.style.left = Math.max(8, Math.min(scrollX + r.left, scrollX + innerWidth - pop.offsetWidth - 8)) + "px";
  const done = c => { pop.remove(); hubToast(`Added to “${c.name}”`); };
  pop.addEventListener("click", e => { const b = e.target.closest("[data-cid]"); if (b) { const c = Coll.all().find(x => x.id === b.dataset.cid); if (c && Coll.addTo(c.id, item)) done(c); } });
  pop.querySelector("form").addEventListener("submit", e => { e.preventDefault(); const n = $("#cpname").value.trim(); if (!n) return; const c = Coll.make(n); Coll.addTo(c.id, item); done(c); });
  setTimeout(() => { const off = e => { if (!pop.contains(e.target) && e.target !== btn) { pop.remove(); document.removeEventListener("click", off); } }; document.addEventListener("click", off); }, 0);
  pop.addEventListener("keydown", e => { if (e.key === "Escape") { pop.remove(); btn.focus(); } });
  const f = pop.querySelector("input"); if (f && !Coll.all().length) f.focus();
}
function hubChanges() { if (!HX.changes) HX.changes = getJSON(HUB_ROOT + "changes.json").then(j => j.items || {}).catch(() => ({})); return HX.changes; }
async function hubWatchBadge() {
  const b = $("#watchbtn"); if (!b) return;
  const w = Watch.all(), keys = Object.keys(w), dot = b.querySelector(".wdot");
  b.classList.toggle("has", keys.length > 0);
  if (!keys.length) { dot.hidden = true; return; }
  const ch = await hubChanges(), n = keys.filter(k => ch[k] && ch[k] > (w[k].seen || w[k].added || "")).length;
  dot.hidden = !n; dot.textContent = n > 9 ? "9+" : n;
  b.title = n ? `Your watchlist: ${n} changed since you last looked` : "Your watchlist";
  b.setAttribute("aria-label", b.title);
}

/* ---- toolbar on an instrument or judgment page ---- */
function hubPrint(mode) {
  const body = document.body; body.classList.toggle("print-text", mode === "text");
  const done = () => { body.classList.remove("print-text"); removeEventListener("afterprint", done); };
  addEventListener("afterprint", done); setTimeout(() => window.print(), 30);
}
function hubToolbar(el, o) {
  if (!el) return;
  const draw = () => {
    const on = Watch.has(o.key);
    el.innerHTML = `<div class="dtools" role="toolbar" aria-label="Page tools">
      <button type="button" class="btn g sm${on ? " on" : ""}" data-t="watch" aria-pressed="${on}">${on ? I.starOn : I.star} ${on ? "Watching" : "Watch"}</button>
      <button type="button" class="btn g sm" data-t="link">${I.link} Copy link</button>
      <button type="button" class="btn g sm" data-t="share" aria-expanded="false">${I.share} Share</button>
      <button type="button" class="btn g sm" data-t="cite">${I.quote} Copy citation</button>
      <button type="button" class="btn g sm" data-t="print">${I.print} Print or save PDF</button>${o.collItem ? `<button type="button" class="btn g sm" data-t="coll">${I.bookmark} Add to collection</button>` : ""}<a class="lnk rerr" href="${HUB_ROOT}feedback/?type=error&amp;from=${encodeURIComponent(location.pathname + location.hash)}">Report an error on this page</a></div>
      <div class="dshare" hidden>${hubShareLinks(o.url, o.title)}</div>
      <div class="printonly">${esc(o.printLine || "")}</div>`;
  };
  draw();
  el.onclick = e => {
    const b = e.target.closest("[data-t]"); if (!b) return;
    const t = b.dataset.t;
    if (t === "watch") { const on = Watch.toggle(o.key, o.watchInfo); if (on && o.changeDate) Watch.seen(o.key, o.changeDate); draw(); hubToast(on ? "Added to your watchlist" : "Removed from your watchlist"); }
    else if (t === "link") hubCopy(o.url, "Link copied");
    else if (t === "share") {
      /* phones and tablets offer their own share sheet; elsewhere three plain links open */
      if (navigator.share && matchMedia("(pointer:coarse)").matches) { navigator.share({ title: o.title || document.title, url: o.url }).catch(() => {}); return; }
      const box = $(".dshare", el); box.hidden = !box.hidden; b.setAttribute("aria-expanded", box.hidden ? "false" : "true");
    }
    else if (t === "cite") hubCopy(o.cite, "Citation copied");
    else if (t === "print") hubPrint();
    else if (t === "coll") hubCollect(b, Object.assign({ added: new Date().toISOString().slice(0, 10), note: "" }, o.collItem));
  };
}
const pageUrl = hash => location.origin + location.pathname + hash;
/* the plain page of one instrument or judgment: the address to share, because link previews read its own title and description */
const staticUrl = (sec, id) => HUB_ROOT + (sec === "jud" ? "judgments/j/" : secPath(sec) + "/i/") + encodeURIComponent(id) + "/";
I.share = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="m8.3 10.8 7.4-4.4M8.3 13.2l7.4 4.4"/></svg>';
function hubShareLinks(url, title) {
  const u = encodeURIComponent(url || ""), t = String(title || document.title);
  return `<span class="tag">Share this page:</span>
    <a class="lnk" href="https://wa.me/?text=${encodeURIComponent(t + " " + (url || ""))}" target="_blank" rel="noopener">WhatsApp</a>
    <a class="lnk" href="https://www.linkedin.com/sharing/share-offsite/?url=${u}" target="_blank" rel="noopener">LinkedIn</a>
    <a class="lnk" href="mailto:?subject=${encodeURIComponent(t)}&amp;body=${encodeURIComponent(t + "\n" + (url || ""))}">Email</a>`;
}
const todayLong = () => fmtDate(new Date().toISOString().slice(0, 10));

/* Instrument timeline: the dates the site records for one instrument, oldest first. It states events only,
   never which provisions bound anyone on a given day (commencement of single provisions and savings are not recorded). */
const HX_UPD = {};
async function hubTimeline(o, el) {
  const { sec, it, id } = o; if (!el || !it) return;
  el.className = "tlwrap";
  const src = sec.data && sec.data.updates;
  if (src && !HX_UPD[src]) HX_UPD[src] = getJSON(HUB_ROOT + src).then(j => j.updates || []).catch(() => []);
  const ups = src ? (await HX_UPD[src]).filter(u => u.instrument === id && !/enforcement|meeting|faq/i.test(u.kind || "")) : [];
  if (!HX.versions) HX.versions = getJSON(HUB_ROOT + "versions/index.json").catch(() => ({}));
  const vers = (await HX.versions)[sec.id + "/" + id] || [];
  const ev = [], today = new Date().toISOString().slice(0, 10), off = it.url || it.pdf || "";
  const add = (date, what, url, note) => { if (date && /^\d{4}-\d{2}-\d{2}/.test(date)) ev.push({ date: date.slice(0, 10), what, url, note }); };
  add(it.issue, `Issued${it.ref ? " (" + lawText(it.ref, sec.id, true) + ")" : ""}`, off);
  if (it.effective && it.effective !== it.issue) add(it.effective, "Comes into force, as the instrument states", off);
  ups.forEach(u => { add(u.date, (u.title || "").toLowerCase().startsWith(String(u.kind || "").toLowerCase()) ? trunc(u.title, 120) : `${u.kind}: ${trunc(u.title, 110)}`, u.url, ""); if (u.effective && u.effective !== u.date) add(u.effective, `In force: ${trunc(u.title, 90)}`, u.url, ""); });
  vers.forEach(v => add(v.date, "Earlier text kept on this site (see below)", "", ""));
  if (it.updated && !ev.some(e => e.date === it.updated)) add(it.updated, "Consolidated text updated as on this date", off);
  if (!ev.length) { el.remove(); return; }
  ev.sort((a, b) => a.date.localeCompare(b.date));
  const st = it.sc === "old" ? `<li class="tl-end"><span class="tl-d">Status</span><span>${esc(stripChecked(it.status || "Superseded"))}</span></li>` : "";
  el.innerHTML = `<div class="hk">Timeline</div><ol class="tl">${ev.map(e => `<li${e.date > today ? ' class="tl-next"' : ""}><span class="tl-d">${fmtDate(e.date)}${e.date > today ? ' <span class="pill p-grey">Ahead</span>' : ""}</span><span>${e.url ? `<a class="lnk" href="${esc(e.url)}" target="_blank" rel="noopener">${esc(e.what)}</a>` : esc(e.what)}</span></li>`).join("")}${st}</ol>
    <p class="tag" style="margin:6px 0 14px">Dates as recorded on this site, each linked to its source. Single provisions can commence on other dates, and transitional provisions can keep earlier rules alive: check the official text for the position on a given day.</p>`;
}

/* instrument page as tabs: the "On this page" list becomes a tab strip under the tools, with short names */
const TAB_NAMES = { glance: "Overview", who: "Applies to", obligations: "Obligations", deadlines: "Deadlines", breach: "Penalties", definitions: "Definitions", related: "Related laws", rulings: "Judicial interpretation", history: "Amendments", text: "Official text" };
function hubTabs(o) {
  const { sec, it, id } = o, dos = $(".dossier"), tools = $("#hubtools"); if (!dos || !tools) return;
  const old = $$(".toc a[data-sec]"); if (!old.length) return;
  const cnt = { obligations: (it.obl || []).length, deadlines: (it.time || []).length };
  const tab = (a, label) => `<a href="#d/${id}/${a}" data-sec="${a}">${esc(label)}${cnt[a] ? `<i>${cnt[a]}</i>` : ""}</a>`;
  $$(".tocm, .itabs").forEach(x => x.parentNode.removeChild(x));
  const nav = document.createElement("nav"); nav.className = "itabs"; nav.setAttribute("aria-label", "Sections of this page");
  nav.innerHTML = old.map(a => tab(a.dataset.sec, TAB_NAMES[a.dataset.sec] || a.textContent)).join("");
  tools.after(nav); hubFade(nav);
  const ft = $("#s-text"); if (ft) ft.textContent = "Official text";
  /* rulings that interpret this instrument */
  const hist = $("#s-history");
  if (hist && !$("#s-rulings")) {
    const h = document.createElement("h2"); h.id = "s-rulings"; h.textContent = "Judicial interpretation"; h.hidden = true;
    const box = document.createElement("div"); box.id = "hubrul"; box.hidden = true;
    hist.before(h, box);
    if (!HX.juds) HX.juds = getJSON(HUB_ROOT + "judgments/data/judgments.json").then(d => d.judgments || []).catch(() => []);
    HX.juds.then(J => {
      const hits = J.filter(j => (j.links || []).some(l => l.section === sec.id && l.id === id)).sort((a, b) => String(b.date).localeCompare(String(a.date)));
      if (!hits.length || !document.body.contains(box)) return;
      box.innerHTML = hits.slice(0, 12).map(j => `<div class="ob"><span class="pill p-grey">${esc(j.court || "")}</span><span><a class="lnk" href="${HUB_ROOT}judgments/#j/${encodeURIComponent(j.id)}">${esc(j.title)}</a> <span class="tag">${fmtDate(j.date)}</span><br><span style="font-size:14px">${esc(j.topic || "")}</span></span></div>`).join("") + (hits.length > 12 ? `<p class="tag">${hits.length - 12} more in the <a class="lnk" href="${HUB_ROOT}judgments/">Financial Law Reporter</a>.</p>` : "");
      h.hidden = box.hidden = false;
      /* the new section sits above Amendments and Official text, so re-land on the section the link asked for */
      const tgt = o.anchor === "rulings" ? h : (o.anchor === "history" || o.anchor === "text") && scrollY > 50 ? $("#s-" + o.anchor) : null;
      if (tgt) tgt.scrollIntoView();
      const at = nav.querySelector('[data-sec="history"]'); if (at && !nav.querySelector('[data-sec="rulings"]')) { at.insertAdjacentHTML("beforebegin", `<a href="#d/${id}/rulings" data-sec="rulings">${TAB_NAMES.rulings}<i>${hits.length}</i></a>`); hubFade(nav); }
    });
  }
  /* keep the current tab marked while reading */
  const spy = () => { const hs = $$(".dossier h2[id]").filter(x => !x.hidden); if (!hs.length || !document.body.contains(nav)) return; const lim = (parseInt(getComputedStyle(document.documentElement).getPropertyValue("--toph")) || 66) + 150; let cur = hs[0].id; hs.forEach(x => { if (x.getBoundingClientRect().top < lim) cur = x.id; });
    $$("a", nav).forEach(a => { const on = "s-" + a.dataset.sec === cur; a.classList.toggle("on", on); if (on && nav.scrollWidth > nav.clientWidth + 4) nav.scrollLeft = Math.max(0, a.offsetLeft - 40); }); };
  addEventListener("scroll", spy, { passive: true }); spy();
}

/* Called by each section page after it draws an instrument page. o: { sec, it, id, anchor } */
async function hubDocMount(o) {
  const { sec, it, id } = o; if (!it) return;
  hubTabs(o);
  const key = sec.id + "/" + id, unit = unitFor(id, it.type);
  const title = it.title || it.label, upd = it.updated ? `, as updated on ${fmtDate(it.updated)}` : "";
  const official = it.url || it.pdf || "";
  const ch = await hubChanges(), changeDate = ch[key] || it.updated || "";
  const citeFor = label => `${title}${label ? ", " + unitLabel(unit, label) : ""}${it.ref && !label ? ` (${lawText(it.ref, sec.id, true)})` : ""}${upd}.${official ? " " + official : ""}`;
  hubToolbar($("#hubtools"), {
    key, url: staticUrl(sec.id, id), title: it.label + " · The Geeky Lawyer", cite: citeFor(""), changeDate,
    watchInfo: { t: it.label, s: sec.short, h: secPath(sec.id) + "/#d/" + id },
    printLine: `The Geeky Lawyer · ${pageUrl(`#d/${id}`)} · printed ${todayLong()}. Not legal advice; the official text governs.`,
    collItem: { key, sec: sec.id, id, slug: "", lab: "", title: it.label, text: "", h: "", url: pageUrl(`#d/${id}`), official, cite: citeFor("") },
  });
  if (Watch.has(key)) Watch.seen(key, changeDate);
  { const dos = $(".dossier"); if (dos) for (const c of dos.children) { c.classList.add("pkeep"); if (c.id === "hubtools") break; } }
  /* full text */
  const box = $("#hubtext");
  if (box) {
    const want = /^para-/.test(o.anchor || "") ? o.anchor : "";
    box.innerHTML = `<div class="ftbar"><button type="button" class="btn g sm" data-ft="open">Show the full text</button><span class="tag">Every ${unit} has its own link and citation.</span></div>`;
    let paras = null;
    const draw = async (scrollTo) => {
      box.innerHTML = `<p class="tag">Opening the full text…</p>`;
      if (!paras) paras = hubParas(await hubDocChunks(key));
      if (!paras || !paras.length) { box.innerHTML = `<p class="empty">The full text of this instrument is not on the site yet.${official ? ` <a class="lnk" href="${esc(official)}" target="_blank" rel="noopener">Read the official text ${I.ext}</a>` : ""}</p>`; return; }
      let chap = null, html = `<div class="ftbar"><button type="button" class="btn g sm" data-ft="print">${I.print} Print the full text</button><button type="button" class="btn g sm" data-ft="close">Hide the full text</button><span class="tag">${paras.length} ${paras.length === 1 ? "part" : "parts"}. The official text governs.</span></div><div class="ft">`;
      paras.forEach(p => {
        if (p.chap && p.chap !== chap) { chap = p.chap; html += `<h3 class="ftch">${esc(chap)}</h3>`; }
        const lab = unitLabel(unit, p.label);
        html += `<div class="ftp" id="para-${esc(p.slug)}">${p.alts.map(x => `<span class="ftalt" id="para-${esc(x)}"></span>`).join("")}<div class="ftl">${lab ? `<b>${esc(cap(lab))}</b>` : ""}<span class="fta"><button type="button" class="ftb" data-plink="${esc(p.slug)}" title="Copy link to this ${unit}" aria-label="Copy link to ${esc(lab || "this part")}">${I.link}</button><button type="button" class="ftb" data-pcite="${esc(p.slug)}" title="Copy citation" aria-label="Copy citation for ${esc(lab || "this part")}">${I.quote}</button><button type="button" class="ftb" data-pcoll="${esc(p.slug)}" title="Add to a collection" aria-label="Add ${esc(lab || "this part")} to a collection">${I.bookmark}</button></span></div><div class="ftx">${esc(sxClean(p.text))}</div></div>`;
      });
      box.innerHTML = html + "</div>";
      if (scrollTo) {
        let a = scrollTo, el = document.getElementById(a);
        while (!el && /-[^-]+$/.test(a.slice(5))) { a = a.replace(/-[^-]+$/, ""); el = document.getElementById(a); }   /* para-12-1 → para-12 */
        const blk = el && el.closest(".ftp"); if (blk) { blk.classList.add("hit"); blk.scrollIntoView({ block: "start" }); }
      }
    };
    box.onclick = e => {
      const b = e.target.closest("[data-ft],[data-plink],[data-pcite],[data-pcoll]"); if (!b) return;
      if (b.dataset.ft === "open") draw();
      else if (b.dataset.ft === "close") { box.innerHTML = `<div class="ftbar"><button type="button" class="btn g sm" data-ft="open">Show the full text</button></div>`; $("#s-text").scrollIntoView(); }
      else if (b.dataset.ft === "print") hubPrint("text");
      else if (b.dataset.plink) { history.replaceState(null, "", `#d/${id}/para-${b.dataset.plink}`); hubCopy(pageUrl(`#d/${id}/para-${b.dataset.plink}`), "Link to this " + unit + " copied"); }
      else if (b.dataset.pcite) { const p = paras.find(x => x.slug === b.dataset.pcite); hubCopy(citeFor(p ? p.label : ""), "Citation copied"); }
      else if (b.dataset.pcoll) { const p = paras.find(x => x.slug === b.dataset.pcoll); if (p) hubCollect(b, { key, sec: sec.id, id, slug: p.slug, lab: p.label ? cap(unitLabel(unit, p.label)) : trunc(p.chap || "Introduction", 70), title: it.label, text: p.text.slice(0, 6000), h: textHash(p.text), url: pageUrl(`#d/${id}/para-${p.slug}`), official, cite: citeFor(p.label), added: new Date().toISOString().slice(0, 10), note: "" }); }
    };
    if (want) draw(want);
  }
  /* earlier versions and redline */
  const vb = $("#hubver");
  if (vb) {
    hubTimeline(o, vb.parentNode.insertBefore(document.createElement("div"), vb));
    if (!HX.versions) HX.versions = getJSON(HUB_ROOT + "versions/index.json").catch(() => ({}));
    const list = (await HX.versions)[key] || [];
    vb.innerHTML = list.length
      ? `<div class="vbox"><div class="hk">Regulatory Diff: earlier versions of the text</div>${list.map(v => `<div class="ob"><span class="pill p-grey">As on ${fmtDate(v.date)}</span><span><button type="button" class="lnk" data-cmp="${esc(v.file)}" data-date="${esc(v.date)}">${I.diff} Compare with the current text</button></span></div>`).join("")}<div id="hubdiff"></div></div>`
      : `<p class="tag" style="margin:6px 0 10px">${I.diff} When this text is amended, the earlier version is kept here with a redline of every change.</p>`;
    vb.onclick = async e => {
      const b = e.target.closest("[data-cmp]"); if (!b) return;
      const out = $("#hubdiff"); out.innerHTML = `<p class="tag">Comparing…</p>`;
      const [old, cur] = await Promise.all([getJSON(HUB_ROOT + b.dataset.cmp).catch(() => null), hubDocChunks(key)]);
      if (!old || !cur) { out.innerHTML = `<p class="empty">The comparison could not be loaded.</p>`; return; }
      out.innerHTML = hubRedline(hubParas(old.chunks), hubParas(cur), unit, b.dataset.date, changeDate || it.updated);
      out.scrollIntoView({ block: "start", behavior: "smooth" });
    };
  }
}

/* ---- redline: paragraphs matched by label, words compared inside each ---- */
function hubWordDiff(a, b) {
  const A = a.match(/\S+\s*/g) || [], B = b.match(/\S+\s*/g) || [];
  if (A.length * B.length > 4e6) return `<del>${esc(a)}</del><ins>${esc(b)}</ins>`;
  const n = A.length, m = B.length, W = m + 1, L = new Uint32Array((n + 1) * W);
  const eq = (x, y) => x.trim() === y.trim();
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i * W + j] = eq(A[i], B[j]) ? L[(i + 1) * W + j + 1] + 1 : Math.max(L[(i + 1) * W + j], L[i * W + j + 1]);
  let i = 0, j = 0, out = "", d = "", s = "";
  const flush = () => { if (d) out += `<del>${esc(d)}</del>`; if (s) out += `<ins>${esc(s)}</ins>`; d = s = ""; };
  while (i < n && j < m) {
    if (eq(A[i], B[j])) { flush(); out += esc(B[j]); i++; j++; }
    else if (L[(i + 1) * W + j] >= L[i * W + j + 1]) d += A[i++]; else s += B[j++];
  }
  while (i < n) d += A[i++]; while (j < m) s += B[j++]; flush();
  return out;
}
function hubRedline(oldP, curP, unit, oldDate, curDate) {
  const key = p => p.slug, norm = t => String(t).replace(/\s+/g, " ").trim();
  const om = new Map(oldP.map(p => [key(p), p])), cm = new Map(curP.map(p => [key(p), p]));
  const rows = []; let oi = 0;
  curP.forEach(p => {
    const o = om.get(key(p));
    if (o) { const at = oldP.indexOf(o); for (; oi < at; oi++) if (!cm.has(key(oldP[oi]))) rows.push({ k: "del", o: oldP[oi] }); oi = Math.max(oi, at + 1); }
    rows.push(o ? (norm(o.text) === norm(p.text) ? { k: "same", p } : { k: "chg", o, p }) : { k: "add", p });
  });
  for (; oi < oldP.length; oi++) if (!cm.has(key(oldP[oi]))) rows.push({ k: "del", o: oldP[oi] });
  const nC = rows.filter(r => r.k === "chg").length, nA = rows.filter(r => r.k === "add").length, nD = rows.filter(r => r.k === "del").length;
  const lab = p => esc(cap(unitLabel(unit, p.label) || "Opening text"));
  const body = rows.map(r => r.k === "same" ? `<div class="rl same"><div class="ftl"><b>${lab(r.p)}</b><span class="tag">No change</span></div></div>`
    : r.k === "chg" ? `<div class="rl chg"><div class="ftl"><b>${lab(r.p)}</b><span class="tag">Changed</span></div><div class="ftx">${hubWordDiff(sxClean(r.o.text), sxClean(r.p.text))}</div></div>`
    : r.k === "add" ? `<div class="rl add"><div class="ftl"><b>${lab(r.p)}</b><span class="tag">New</span></div><div class="ftx"><ins>${esc(sxClean(r.p.text))}</ins></div></div>`
    : `<div class="rl del"><div class="ftl"><b>${lab(r.o)}</b><span class="tag">Removed</span></div><div class="ftx"><del>${esc(sxClean(r.o.text))}</del></div></div>`).join("");
  return `<div class="rlhead"><b>Text as on ${fmtDate(oldDate)} compared with the current text${curDate ? ` (as on ${fmtDate(curDate)})` : ""}</b>
    <span class="tag">${nC} changed, ${nA} new, ${nD} removed. <ins>Added words</ins> <del>Removed words</del></span>
    <label class="tag rlall"><input type="checkbox" onchange="this.closest('.vbox').classList.toggle('showsame',this.checked)"> Show unchanged ${unit}s too</label></div>${nC + nA + nD ? body : `<p class="empty">The wording is the same; only layout differs.</p>`}`;
}

/* Called by the judgments page after it draws a judgment */
async function hubJudMount(o) {
  const j = o.j; if (!j) return;
  const key = "jud/" + j.id, ch = await hubChanges();
  const cite = `${j.title}, ${j.court}, decided ${fmtDate(j.date)}${j.neutral_citation ? `, ${j.neutral_citation}` : ""}${j.report_citation && j.report_citation !== j.neutral_citation ? `, ${j.report_citation}` : ""}.${j.url ? " " + j.url : ""}`;
  hubToolbar($("#hubtools"), { key, url: staticUrl("jud", j.id), title: j.title + " · The Geeky Lawyer", cite, changeDate: ch[key] || "",
    watchInfo: { t: j.title, s: "Judgments", h: "judgments/#j/" + j.id },
    printLine: `The Geeky Lawyer · ${pageUrl(`#j/${j.id}`)} · printed ${todayLong()}. A summary, not the judgment; read the judgment before relying on it.` });
  if (Watch.has(key)) Watch.seen(key, ch[key]);
}

/* ---- common questions: answered from faq/faq.json before the question goes to the AI ---- */
function hubFaq() { if (!HX.faq) HX.faq = getJSON(HUB_ROOT + "faq/faq.json").then(d => (d.items || []).filter(x => x.status === "approved")).catch(() => []); return HX.faq; }
const faqWords = s => [...new Set(tok(s).filter(w => w.length > 2 && !STOP.has(w)).map(jstem))];
async function faqMatch(raw) {
  const items = await hubFaq(), q = new Set(faqWords(raw)); if (q.size < 2) return null;
  let best = null;
  items.forEach(x => {
    const k = faqWords(x.q + " " + (x.keywords || []).join(" ")), core = faqWords(x.q);
    const hit = core.filter(w => q.has(w)).length, cov = hit / Math.max(1, core.length), qc = k.filter(w => q.has(w)).length / q.size;
    const sc = cov * 0.6 + qc * 0.4;
    if (hit >= 2 && cov >= 0.6 && qc >= 0.5 && (!best || sc > best.sc)) best = { x, sc };
  });
  return best && best.x;
}
function faqRefHref(r) { return HUB_ROOT + (r.sec === "jud" ? `judgments/#j/${r.id}` : `${secPath(r.sec)}/#d/${r.id}${r.para ? "/para-" + paraSlug(r.para) : ""}`); }
function faqAnswerHTML(x) {
  const paras = String(x.a || "").split(/\n{2,}/).map(p => `<p>${esc(p).replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>")}</p>`).join("");
  const refs = (x.refs || []).map(r => `<a class="lnk" href="${esc(faqRefHref(r))}">${esc(r.label || r.id)}</a>`).join(" · ");
  return paras + (refs ? `<p class="jsrc">Where it says so: ${refs}</p>` : "");
}

/* header star: the watchlist button, drawn next to the theme toggle on every page */
(function () {
  const add = () => {
    const tb = $("#themebtn"); if (!tb || $("#watchbtn")) return !!tb;
    const a = document.createElement("a"); a.id = "watchbtn"; a.className = "iconbtn"; a.href = HUB_ROOT + "watchlist/"; a.title = "Your watchlist"; a.setAttribute("aria-label", "Your watchlist");
    a.innerHTML = `${I.star}<i class="wdot" hidden></i>`; tb.before(a); hubWatchBadge(); return true;
  };
  if (!add()) new MutationObserver((m, o) => { if (add()) o.disconnect(); }).observe(document.documentElement, { childList: true, subtree: true });
})();

/* Task guides: tick off each step (kept in this browser), print a checklist, and jump from the timeline to its stage */
function guideKit(){
  const route = document.getElementById("route"); if (!route) return;
  const key = "guide." + location.pathname.replace(/\/index\.html$/, "/").split("/").filter(Boolean).pop();
  const cards = [...route.querySelectorAll(".stage .card")];
  if (!cards.length) return;
  const done = new Set(store.get(key, "").split(",").filter(Boolean));
  cards.forEach((c, i) => {
    const h = c.querySelector("h3"); if (!h) return;
    const id = String(i + 1);
    const lab = document.createElement("label"); lab.className = "gtick";
    lab.innerHTML = `<input type="checkbox" data-g="${id}"${done.has(id) ? " checked" : ""}><span>Done</span>`;
    c.appendChild(lab); c.classList.toggle("gdone", done.has(id));
  });
  const bar = document.createElement("div"); bar.className = "gbar";
  const paint = () => { bar.innerHTML = `<b>${done.size} of ${cards.length} steps ticked</b><span class="tag">Ticks are kept in this browser only.</span><span class="sp"></span><button type="button" class="btn g sm" data-gp>Print checklist</button><button type="button" class="lnk" data-gc${done.size ? "" : " hidden"}>Clear ticks</button>`; };
  paint(); route.parentNode.insertBefore(bar, route);
  route.addEventListener("change", e => { const b = e.target.closest("[data-g]"); if (!b) return; b.checked ? done.add(b.dataset.g) : done.delete(b.dataset.g); b.closest(".card").classList.toggle("gdone", b.checked); store.set(key, [...done].join(",")); paint(); });
  bar.addEventListener("click", e => {
    if (e.target.closest("[data-gp]")) { document.documentElement.classList.add("gprint"); window.print(); setTimeout(() => document.documentElement.classList.remove("gprint"), 500); }
    if (e.target.closest("[data-gc]")) { done.clear(); store.set(key, ""); route.querySelectorAll("[data-g]").forEach(b => { b.checked = false; b.closest(".card").classList.remove("gdone"); }); paint(); }
  });
  /* timeline: a station coloured for a stage takes you to that stage */
  const stages = [...route.querySelectorAll(".stage")];
  document.querySelectorAll("#rail .tick").forEach(t => {
    const m = String(t.getAttribute("class") || "").match(/\bs([1-9])\b/) || (t.dataset.s ? [0, t.dataset.s] : null);
    const st = m && stages[+m[1] - 1]; if (!st) return;
    t.tabIndex = 0; t.setAttribute("role", "button"); t.title = "Go to this stage";
    const go = () => { st.scrollIntoView({ behavior: "smooth", block: "start" }); st.classList.add("gflash"); setTimeout(() => st.classList.remove("gflash"), 1600); };
    t.addEventListener("click", go); t.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
  });
}
