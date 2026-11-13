"use strict";

/* ---------- Variables and settings ---------- */
const EXPIRY_DAYS = 30; // Instructor rule (sample): found items older than this go to storage
const CATEGORIES = [
  "Bag", "Electronics", "Keys", "Clothing", "ID or cards", "Books",
  "Mobile phone", "Wallet or purse", "Documents", "Jewelry", "Accessories", "Other"
];
const LOCATIONS = [
  "Islamabad Capital Territory",
  "Lahore, Punjab",
  "Faisalabad, Punjab",
  "Rawalpindi, Punjab",
  "Multan, Punjab",
  "Karachi, Sindh",
  "Hyderabad, Sindh",
  "Sukkur, Sindh",
  "Peshawar, Khyber Pakhtunkhwa",
  "Abbottabad, Khyber Pakhtunkhwa",
  "Quetta, Balochistan",
  "Gwadar, Balochistan",
  "Gilgit, Gilgit-Baltistan",
  "Muzaffarabad, Azad Jammu and Kashmir",
  "Other (specify in description)"
];

/* ---------- Date helpers ---------- */
const pad = n => String(n).padStart(2, "0");
function toISO(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
function daysAgo(n) { const d = new Date(); d.setDate(d.getDate() - n); return toISO(d); }
function daysBetween(a, b) { return Math.round((new Date(a) - new Date(b)) / 86400000); }
function daysSince(iso) { return daysBetween(toISO(new Date()), iso); }

/* ---------- Sample records (array of objects) ---------- */
let cases = [
  { id: 1, type: "lost",  name: "Black laptop bag", category: "Bag", location: "Library", date: daysAgo(2),
    contact: "ali@example.com", description: "Black backpack with a red zip and a laptop inside", resolved: false },
  { id: 2, type: "found", name: "Backpack", category: "Bag", location: "Library", date: daysAgo(1),
    contact: "desk@example.com", description: "Black backpack with red zip found under a table", resolved: false },
  { id: 3, type: "lost",  name: "Hostel room keys", category: "Keys", location: "Hostel block", date: daysAgo(4),
    contact: "sara@example.com", description: "Three keys on a green keychain", resolved: false },
  { id: 4, type: "found", name: "Student card", category: "ID or cards", location: "Cafeteria", date: daysAgo(3),
    contact: "desk@example.com", description: "Student card, name starts with Z, found near the tills", resolved: false },
  { id: 5, type: "found", name: "Wireless earbuds", category: "Electronics", location: "Sports ground", date: daysAgo(40),
    contact: "desk@example.com", description: "White earbuds in a small charging case", resolved: false },
  { id: 6, type: "lost",  name: "Grey hoodie", category: "Clothing", location: "Lecture hall A", date: daysAgo(6),
    contact: "bilal@example.com", description: "Grey hoodie with a university logo on the left chest", resolved: false },
  { id: 7, type: "found", name: "Calculus textbook", category: "Books", location: "Lecture hall A", date: daysAgo(5),
    contact: "desk@example.com", description: "Thick calculus textbook with a yellow cover", resolved: true },
  { id: 8, type: "lost",  name: "Car key fob", category: "Keys", location: "Main gate", date: daysAgo(8),
    contact: "hina@example.com", description: "Black car key fob with a small silver ring", resolved: false }
];
let nextId = cases.length + 1;

/* ---------- Page elements ---------- */
const $ = id => document.getElementById(id);
const form = $("case-form"), formMsg = $("form-msg");
const filters = $("filters"), fQuery = $("f-query"), fStatus = $("f-status"), fCategory = $("f-category");
const box = $("cases"), emptyMsg = $("empty"), countMsg = $("count"), stats = $("stats");
const matchSelect = $("match-select"), matchList = $("match-list"), matchMsg = $("match-msg");

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/* ---------- Interaction 1: filtering ---------- */
function filterCases(list, f) {
  const q = f.query.trim().toLowerCase();
  return list.filter(c => {
    const statusOk = f.status === "all" ||
      (f.status === "resolved" ? c.resolved : !c.resolved && c.type === f.status);
    const categoryOk = f.category === "all" || c.category === f.category;
    const textOk = !q || `${c.name} ${c.description} ${c.location}`.toLowerCase().includes(q);
    return statusOk && categoryOk && textOk;
  });
}

function buildCard(c) {
  const card = el("article", `card ${c.type}${c.resolved ? " resolved" : ""}`);
  card.append(el("h3", "", c.name));

  const badges = el("p");
  badges.append(el("span", `badge ${c.type}`, c.resolved ? `${c.type} (resolved)` : c.type));
  if (c.type === "found" && !c.resolved && daysSince(c.date) > EXPIRY_DAYS) {
    badges.append(" ", el("span", "badge warn", `Over ${EXPIRY_DAYS} days: move to storage`));
  }
  card.append(badges);

  card.append(el("p", "meta", `${c.category} - ${c.location} - ${c.date}`));
  card.append(el("p", "", c.description));
  card.append(el("p", "meta", `Contact: ${c.contact}`));

  if (!c.resolved) {
    const btn = el("button", "secondary", "Mark resolved");
    btn.type = "button";
    btn.dataset.id = c.id;
    card.append(btn);
  }
  return card;
}

function renderCases() {
  const list = filterCases(cases, {
    query: fQuery.value, status: fStatus.value, category: fCategory.value
  }).sort((a, b) => b.date.localeCompare(a.date));

  box.replaceChildren(...list.map(buildCard));
  emptyMsg.hidden = list.length > 0;           // empty state
  countMsg.textContent = `${list.length} of ${cases.length} cases shown`;

  const open = cases.filter(c => !c.resolved);
  stats.textContent = `${open.filter(c => c.type === "lost").length} lost open, ` +
    `${open.filter(c => c.type === "found").length} found open, ` +
    `${cases.length - open.length} resolved`;

  renderMatchOptions();
}

/* ---------- Interaction 2: matching a lost report to found items ---------- */
function keywords(text) {
  return new Set(text.toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3));
}

function scoreMatch(lost, found) {
  let score = 0;
  if (lost.category === found.category) score += 3;
  if (lost.location === found.location) score += 2;
  const lostWords = keywords(`${lost.name} ${lost.description}`);
  for (const w of keywords(`${found.name} ${found.description}`)) {
    if (lostWords.has(w)) score += 1;
  }
  if (Math.abs(daysBetween(lost.date, found.date)) <= 7) score += 1;
  return score;
}

function renderMatchOptions() {
  const keep = matchSelect.value;
  const lostOpen = cases.filter(c => c.type === "lost" && !c.resolved);
  matchSelect.replaceChildren(new Option("Choose a lost report", ""),
    ...lostOpen.map(c => new Option(`${c.name} (${c.location})`, c.id)));
  matchSelect.value = lostOpen.some(c => String(c.id) === keep) ? keep : "";
  renderMatches();
}

function renderMatches() {
  matchList.replaceChildren();
  matchMsg.className = "";
  const lost = cases.find(c => String(c.id) === matchSelect.value);
  if (!lost) { matchMsg.textContent = "Choose a lost report to see likely matches."; return; }

  const results = cases
    .filter(c => c.type === "found" && !c.resolved)
    .map(c => ({ item: c, score: scoreMatch(lost, c) }))
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3);

  if (results.length === 0) { matchMsg.textContent = "No likely matches yet. Check again after new items are found."; return; }
  matchMsg.textContent = "";
  for (const r of results) {
    matchList.append(el("li", "", `${r.item.name} - ${r.item.location}, ${r.item.date} (score ${r.score})`));
  }
}

/* ---------- Form handling and validation ---------- */
function showFormMsg(text, isError) {
  formMsg.textContent = text;
  formMsg.className = isError ? "error" : "ok";
}

form.addEventListener("submit", e => {
  e.preventDefault(); // browser validation has already passed if we are here
  const d = new FormData(form);
  if (d.get("date") > toISO(new Date())) {
    showFormMsg("The date cannot be in the future.", true);
    return;
  }
  cases.push({
    id: nextId++, type: d.get("type"), name: d.get("name").trim(), category: d.get("category"),
    location: d.get("location"), date: d.get("date"), contact: d.get("contact").trim(),
    description: d.get("description").trim(), resolved: false
  });
  form.reset();
  showFormMsg("Case added to the board.", false);
  renderCases();
});

box.addEventListener("click", e => {
  const id = e.target.dataset.id;
  if (!id) return;
  cases.find(c => String(c.id) === id).resolved = true;
  renderCases();
});

filters.addEventListener("input", renderCases);
filters.addEventListener("reset", () => setTimeout(renderCases, 0)); // run after fields clear
matchSelect.addEventListener("change", renderMatches);

/* ---------- Start-up ---------- */
function fillSelect(select, values) {
  values.forEach(v => select.append(new Option(v, v)));
}
fillSelect($("category"), CATEGORIES);
fillSelect($("location"), LOCATIONS);
fillSelect(fCategory, CATEGORIES);
$("date").max = toISO(new Date());
renderCases();
