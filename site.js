"use strict";

const english = {
  pageTitle: "Law Max — Legal Advisory",
  description: "Discover Law Max’s practice areas and prepare for your first conversation with a lawyer.",
  skip: "Skip to content", home: "Home", practiceNav: "Practice areas", firm: "About us",
  guides: "Guides", language: "Language", nav: "Main navigation", openMenu: "Open menu",
  closeMenu: "Close menu", close: "Close", heroLabel: "Legal advisory",
  headline1: "The law,", headline2: "on your side.",
  intro: "Legal counsel for your business and your personal affairs, from the first question to the resolution of your case.",
  explore: "Explore our practice", expertise: "Expertise", practiceTitle: "Practice areas",
  allServices: "All practice areas", fewerServices: "Show fewer",
  firmTitle: "Listening comes first.",
  firmLead: "What would you like to change by the time your case is resolved?",
  firmBody: "That’s where we begin. Together, we review the documents, weigh your options and agree on the next step. At each stage, you know what needs a decision and what each choice entails.",
  prepare: "Prepare for a meeting", guideLabel: "Before your first meeting",
  guideTitle: "Practical guides", top: "Back to top",
  library: "An open window overlooking Tbilisi, with books stacked on a wooden desk",
  scope: "How we can help", checklist: "Preparation checklist", checked: "Checked",
  loadProblem: "The practice areas and guides could not be loaded.", retry: "Try again"
};

const georgian = {
  pageTitle: document.title, description: document.querySelector('meta[name="description"]').content,
  closeMenu: "მენიუს დახურვა", fewerServices: "ნაკლების ჩვენება", scope: "როგორ გეხმარებით",
  checklist: "მოსამზადებელი სია", checked: "მონიშნულია"
};
for (const node of document.querySelectorAll("[data-t]")) georgian[node.dataset.t] = node.textContent;
for (const node of document.querySelectorAll("[data-label]")) georgian[node.dataset.label] ??= node.getAttribute("aria-label");
for (const node of document.querySelectorAll("[data-alt]")) georgian[node.dataset.alt] = node.alt;
const labels = { ka: georgian, en: english };

function readSetting(key) {
  try { return localStorage.getItem("lawmax." + key); } catch { return null; }
}
function saveSetting(key, value) {
  try { localStorage.setItem("lawmax." + key, value); } catch { /* Settings are optional. */ }
}

let language = readSetting("language") === "en" ? "en" : "ka";
let showAll = false;
let catalog = null;
const checks = new Map();
const dialog = document.querySelector("#detail");
const navToggle = document.querySelector(".menu-toggle");
const mobileNav = document.querySelector("#mobile-nav");
const allServices = document.querySelector("#all-services");
const services = document.querySelector("#service-grid");
const guides = document.querySelector("#guide-list");
const desktopLayout = matchMedia("(min-width: 731px)");

function element(tag, className, value) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
}

function icon(name, className = "icon") {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("class", className);
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(ns, "use");
  use.setAttribute("href", "#" + name);
  svg.append(use);
  return svg;
}

function entryRow(item, isGuide) {
  const row = element("article", isGuide ? "guide-row" : "service-card");
  const heading = element("h3");
  const button = element("button", "entry-link", item.title);
  button.type = "button";
  button.setAttribute("aria-haspopup", "dialog");
  button.addEventListener("click", () => openDetail(item, isGuide));
  heading.append(button);
  const mark = element("span", isGuide ? "guide-arrow" : "card-arrow");
  mark.append(icon(isGuide ? "arrow" : "diagonal"));
  if (!isGuide) row.append(icon(item.id, "service-icon"));
  row.append(heading, element("p", "", item.summary), mark);
  return row;
}

function updateServiceList() {
  Array.from(services.children).forEach((card, index) => { card.hidden = index >= 3 && !showAll; });
  allServices.setAttribute("aria-expanded", String(showAll));
  allServices.querySelector("span").textContent = labels[language][showAll ? "fewerServices" : "allServices"];
}

function getChecked(item) {
  if (checks.has(item.id)) return checks.get(item.id);
  let saved = [];
  try { saved = JSON.parse(readSetting("guide." + item.id)) || []; } catch { /* Start with an empty list. */ }
  const indices = Array.isArray(saved) ? saved.filter(i => Number.isInteger(i) && i >= 0 && i < item.items.length) : [];
  const selected = new Set(indices);
  checks.set(item.id, selected);
  return selected;
}

function checklist(item) {
  const list = element("ul", "detail-items check-list");
  const count = element("p", "check-status");
  count.setAttribute("role", "status");
  const selected = getChecked(item);
  const updateCount = () => { count.textContent = labels[language].checked + " " + selected.size + " / " + item.items.length; };
  item.items.forEach((text, index) => {
    const input = element("input");
    input.type = "checkbox";
    input.checked = selected.has(index);
    input.addEventListener("change", () => {
      if (input.checked) selected.add(index);
      else selected.delete(index);
      saveSetting("guide." + item.id, JSON.stringify([...selected]));
      updateCount();
    });
    const label = element("label");
    label.append(input, element("span", "", text));
    const li = element("li");
    li.append(label);
    list.append(li);
  });
  updateCount();
  return [list, count];
}

function openDetail(item, isGuide) {
  const t = labels[language];
  document.querySelector("#dialog-label").textContent = isGuide ? t.guides : t.practiceTitle;
  document.querySelector("#dialog-title").textContent = item.title;
  document.querySelector("#dialog-description").textContent = isGuide ? item.summary : item.detail;
  const body = document.querySelector("#dialog-body");
  body.replaceChildren(element("h3", "detail-label", isGuide ? t.checklist : t.scope));
  if (isGuide) {
    body.append(...checklist(item));
  } else {
    const list = element("ul", "detail-items");
    list.append(...item.items.map(text => element("li", "scope-item", text)));
    body.append(list);
  }
  dialog.showModal();
  dialog.scrollTop = 0;
}

function setMenu(open) {
  mobileNav.hidden = !open;
  navToggle.setAttribute("aria-expanded", String(open));
  navToggle.setAttribute("aria-label", labels[language][open ? "closeMenu" : "openMenu"]);
  navToggle.querySelector("use").setAttribute("href", open ? "#close" : "#menu");
}

function setLanguage(value) {
  language = value;
  const t = labels[value];
  document.documentElement.lang = value;
  document.title = t.pageTitle;
  document.querySelector('meta[name="description"]').content = t.description;
  document.querySelectorAll("[data-t]").forEach(node => { node.textContent = t[node.dataset.t]; });
  document.querySelectorAll("[data-label]").forEach(node => { node.setAttribute("aria-label", t[node.dataset.label]); });
  document.querySelectorAll("[data-alt]").forEach(node => { node.alt = t[node.dataset.alt]; });
  document.querySelectorAll("[data-lang]").forEach(node => node.setAttribute("aria-pressed", String(node.dataset.lang === value)));
  renderCatalog();
  setMenu(false);
}

function renderCatalog() {
  if (!catalog) return;
  const content = catalog[language];
  services.replaceChildren(...content.services.map(item => entryRow(item, false)));
  guides.replaceChildren(...content.guides.map(item => entryRow(item, true)));
  updateServiceList();
  allServices.hidden = false;
}

async function loadCatalog() {
  const errors = document.querySelectorAll(".catalog-error");
  errors.forEach(node => { node.hidden = true; });
  try {
    const response = await fetch(document.documentElement.dataset.catalogUrl || "./api/catalog");
    if (!response.ok) throw new Error("Catalog unavailable");
    catalog = await response.json();
    renderCatalog();
    scheduleNav();
  } catch {
    errors.forEach(node => { node.hidden = false; });
  }
}

document.querySelectorAll("[data-lang]").forEach(button => {
  button.addEventListener("click", () => {
    setLanguage(button.dataset.lang);
    saveSetting("language", language);
  });
});
allServices.addEventListener("click", () => {
  showAll = !showAll;
  updateServiceList();
});
navToggle.addEventListener("click", () => setMenu(mobileNav.hidden));
mobileNav.addEventListener("click", event => { if (event.target.closest("a")) setMenu(false); });
document.addEventListener("click", event => { if (!mobileNav.hidden && !event.target.closest(".site-header")) setMenu(false); });
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !mobileNav.hidden) { setMenu(false); navToggle.focus(); }
});
desktopLayout.addEventListener("change", () => setMenu(false));
dialog.querySelector(".dialog-close").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) {
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  }
});

const sections = Array.from(document.querySelectorAll("main section[id]"));
const navLinks = document.querySelectorAll(".desktop-nav a, .mobile-nav a");
let scheduled = false;
function updateNav() {
  const cutoff = document.querySelector(".site-header").offsetHeight + 100;
  let active = "top";
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= cutoff) active = section.id;
  }
  if (window.scrollY > 0 && Math.ceil(window.scrollY + window.innerHeight) >= document.documentElement.scrollHeight - 1) active = "guides";
  for (const link of navLinks) {
    if (link.hash === "#" + active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  }
  scheduled = false;
}
function scheduleNav() {
  if (!scheduled) { scheduled = true; requestAnimationFrame(updateNav); }
}
window.addEventListener("scroll", scheduleNav, { passive: true });
window.addEventListener("resize", scheduleNav);
document.querySelectorAll(".catalog-error button").forEach(button => button.addEventListener("click", loadCatalog));
setLanguage(language);
loadCatalog();
updateNav();
