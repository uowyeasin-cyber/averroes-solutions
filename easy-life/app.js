const byId = (id) => document.getElementById(id);
const key = "easy-life-data-v1";
const empty = { tasks: [], expenses: [] };
const notice = (text) => { byId("notice").textContent = text; };
function load() {
  try { return JSON.parse(localStorage.getItem(key)) || empty; }
  catch { return empty; }
}
let state = load();
function save(next) {
  try {
    localStorage.setItem(key, JSON.stringify(next));
    state = next;
    render();
    return true;
  } catch {
    notice("Could not save. Check this browser’s storage settings.");
    return false;
  }
}
const button = (label, action) => {
  const element = document.createElement("button");
  element.type = "button";
  element.textContent = label;
  element.addEventListener("click", action);
  return element;
};
// Compare the note with short topic examples, on device and offline.
const topics = {
  Study: "exam class lecture assignment study homework revision library পড়াশোনা পরীক্ষা ক্লাস পড়া",
  Work: "client meeting project deadline proposal invoice office presentation কাজ অফিস মিটিং প্রজেক্ট",
  Shopping: "buy shopping groceries milk bread বাজার কিনতে কেনাকাটা দুধ",
  Health: "doctor medicine exercise appointment gym hospital dentist ডাক্তার ওষুধ ব্যায়াম হাসপাতাল",
  Money: "rent bill budget payment salary transfer expense টাকা বিল ভাড়া বেতন খরচ"
};
const words = text => new Set(text.toLowerCase().normalize().match(/[\p{L}\p{M}\p{N}]+/gu) || []);
const samples = Object.entries(topics).map(([topic,text])=>[topic,words(text)]);
function topicOf(item) {
  const tokens = words(item.text);
  let best = 0, topic = item.due ? "Reminders" : "General";
  for (const [label,sample] of samples) {
    const score = [...sample].filter(word => tokens.has(word)).length / Math.sqrt(sample.size);
    if (score > best) { best = score; topic = label; }
  }
  return topic;
}
const filter = byId("note-category");
for (const label of [...Object.keys(topics),"Reminders","General"]) filter.add(new Option(label));
filter.onchange = render;
function list(target, type, describe) {
  byId(target).replaceChildren(...state[type].map((item) => {
    const row = document.createElement("li");
    row.append(describe(item), document.createElement("br"));
    if (type === "tasks") {
      row.dataset.due = isDue(item);
      const topic = topicOf(item);
      row.hidden = filter.value !== "All notes" && filter.value !== topic;
      row.prepend(topic + " · ");
      row.append(button(item.done ? "Reopen" : "Mark done", () => {
        save({ ...state, tasks: state.tasks.map((entry) => entry.id === item.id ? { ...entry, done: !entry.done } : entry) });
      }));
    }
    row.append(button("Delete", () => save({ ...state, [type]: state[type].filter((entry) => entry.id !== item.id) })));
    return row;
  }));
}
const money = (amount, currency) => new Intl.NumberFormat(undefined, { style: "currency", currency }).format(amount);
const isDue = (item) => !item.done && !!item.due && Date.parse(item.due) <= Date.now();
const setCount = (id, value) => { byId(id).textContent = value; };
function refreshReminders() {
  setCount("due-count", state.tasks.filter(isDue).length);
  Array.from(byId("entries").children).forEach((row, index) => {
    if (state.tasks[index]) row.dataset.due = isDue(state.tasks[index]);
  });
}
function render() {
  list("entries", "tasks", (item) => item.text + (item.done ? " · Done" : item.due ? " · Due " + new Date(item.due).toLocaleString() : ""));
  list("ledger", "expenses", (item) => item.text + " · " + money(item.amount, item.currency));
  byId("entries-empty").hidden = Array.from(byId("entries").children).some(row => !row.hidden);
  byId("entries-empty").textContent = state.tasks.length ? "No notes in this category." : "Your saved notes and reminders will appear here.";
  byId("ledger-empty").hidden = !!state.expenses.length;
  setCount("open-count", state.tasks.filter((item) => !item.done).length);
  setCount("expense-count", state.expenses.length);
  refreshReminders();
  const totals = new Map();
  for (const item of state.expenses) totals.set(item.currency, (totals.get(item.currency) || 0) + Math.round(item.amount * 100));
  byId("totals").textContent = totals.size ? "Total · " + [...totals].map(([currency, cents]) => money(cents / 100, currency)).join(" · ") : "";
}
for (const type of ["tasks", "expenses"]) {
  byId(type).addEventListener("submit", (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const fields = new FormData(form);
    const text = fields.get("text").trim();
    if (!text) return;
    const item = { id: crypto.randomUUID(), text };
    if (type === "tasks") Object.assign(item, { due: fields.get("due"), done: false });
    else Object.assign(item, { amount: Number(fields.get("amount")), currency: fields.get("currency") });
    if (save({ ...state, [type]: [...state[type], item] })) form.reset();
  });
}
render();
setInterval(refreshReminders, 30000);
byId("today").textContent = new Intl.DateTimeFormat(undefined, { weekday: "long", month: "long", day: "numeric" }).format(new Date());

let installPrompt;
window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  installPrompt = event;
});
byId("install").addEventListener("click", async () => {
  if (installPrompt) {
    await installPrompt.prompt();
    installPrompt = null;
    return;
  }
  const help = byId("install-help");
  help.hidden = false;
  help.textContent = "Open this page in Chrome or Safari. On Android, use the browser menu → Install app. On iPhone, use Safari → Share → Add to Home Screen.";
});
if (matchMedia("(display-mode: standalone)").matches || navigator.standalone) byId("install").hidden = true;
if ("serviceWorker" in navigator) navigator.serviceWorker.register("/easy-life/sw.js").catch(() => notice("Offline setup could not finish. You can still use Easy Life online."));

const premiumKey = "easy-life-premium-until";
const hasPremium = () => Number(localStorage.getItem(premiumKey)) > Date.now();
function showPremium() {
  byId("premium-tools").hidden = !hasPremium();
  if (hasPremium()) byId("premium-status").textContent = "Premium active until " + new Date(Number(localStorage.getItem(premiumKey))).toLocaleDateString();
}
showPremium();
byId("activate").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget, submit = form.querySelector("button");
  const status = byId("premium-status");
  submit.disabled = true;
  try {
    const response = await fetch("/api/order?a=easy-life", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form))),
    });
    const result = await response.json();
    if (!response.ok) { status.textContent = result.error; return; }
    localStorage.setItem(premiumKey, String(result.expires));
    form.reset();
    showPremium();
  } catch {
    status.textContent = "Connect to the internet to activate Premium.";
  } finally {
    submit.disabled = false;
  }
});
function download(filename, content, type) {
  if (!hasPremium()) { showPremium(); return; }
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
byId("backup").onclick = () => download("easy-life-backup.json", JSON.stringify(state), "application/json");
byId("csv").onclick = () => {
  const cell = (text) => '"' + (/^[\s]*[=+@-]|^[\t\r\n]/.test(text) ? "'" + text : text).replaceAll('"', '""') + '"';
  const rows = state.expenses.map((item) => [cell(item.text), item.amount.toFixed(2), item.currency].join(","));
  download("easy-life-expenses.csv", ["Description,Amount,Currency", ...rows].join("\r\n"), "text/csv");
};
byId("restore").onchange = async (event) => {
  const input = event.currentTarget, file = input.files[0];
  input.value = "";
  if (!file || !hasPremium()) return;
  try {
    if (file.size > 5_000_000) throw new Error();
    const { tasks, expenses } = JSON.parse(await file.text());
    const validEntry = (item) => item && typeof item.text === "string" && item.text.length > 0 && item.text.length <= 1500;
    if (!Array.isArray(tasks) || !Array.isArray(expenses) ||
        !tasks.every((v) => validEntry(v) && typeof v.done === "boolean" && typeof v.due === "string" && (!v.due || Number.isFinite(Date.parse(v.due)))) ||
        !expenses.every((v) => validEntry(v) && Number.isFinite(v.amount) && v.amount > 0 && ["MYR", "BDT", "USD"].includes(v.currency))) throw new Error();
    if (confirm("Replace your current entries with this backup?")) {
      const withId = (item) => ({ ...item, id: crypto.randomUUID() });
      if (save({ tasks: tasks.map(withId), expenses: expenses.map(withId) })) notice("Backup restored.");
    }
  } catch {
    notice("That file is not a valid Easy Life backup.");
  }
};
