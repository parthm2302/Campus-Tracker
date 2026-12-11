// ---------- State ----------
const KEY = "campusTracker";
let state = { subjects: [], bills: [], fares: [] };
try { state = JSON.parse(localStorage.getItem(KEY)) || state; } catch (e) {}

const $ = (id) => document.getElementById(id);

function save() {
  localStorage.setItem(KEY, JSON.stringify(state));
  render();
}

// Builds one list item. textContent keeps user input from running as HTML.
function item(list, text, actions, className = "") {
  const li = document.createElement("li");
  li.className = className;
  li.textContent = text;
  const row = document.createElement("div");
  for (const [label, onClick] of actions) {
    const b = document.createElement("button");
    b.textContent = label;
    b.onclick = onClick;
    row.append(b);
  }
  if (actions.length) li.append(row);
  $(list).append(li);
}

const remove = (arr, i) => () => {
  if (confirm("Delete this entry?")) { arr.splice(i, 1); save(); }
};

// ---------- Attendance ----------
function attendanceText({ name, present, total }) {
  if (total === 0) return `${name}: no classes yet`;
  const pct = (present / total * 100).toFixed(1);
  let advice;
  if (present * 4 >= total * 3) {
    const spare = Math.floor((4 * present - 3 * total) / 3);
    advice = `you can miss ${spare} more class(es)`;
  } else {
    advice = `attend the next ${3 * total - 4 * present} class(es) in a row`;
  }
  return `${name}: ${pct}% (${present}/${total}), ${advice}`;
}

// ---------- Mess split ----------
// Works in paise so we never get 0.1 + 0.2 style rounding errors.
function settlements() {
  const bal = {};
  for (const b of state.bills) {
    const paise = Math.round(b.amount * 100);
    bal[b.payer] = (bal[b.payer] || 0) + paise;
    const share = Math.floor(paise / b.people.length);
    const extra = paise % b.people.length;
    b.people.forEach((p, i) => bal[p] = (bal[p] || 0) - share - (i < extra ? 1 : 0));
  }
  const owes = Object.entries(bal).filter(([, v]) => v < 0).map(([n, v]) => [n, -v]);
  const gets = Object.entries(bal).filter(([, v]) => v > 0);
  const result = [];
  let i = 0, j = 0;
  while (i < owes.length && j < gets.length) {
    const pay = Math.min(owes[i][1], gets[j][1]);
    result.push(`${owes[i][0]} pays ${gets[j][0]} ₹${(pay / 100).toFixed(2)}`);
    owes[i][1] -= pay;
    gets[j][1] -= pay;
    if (!owes[i][1]) i++;
    if (!gets[j][1]) j++;
  }
  return result;
}

// "ravi" and "Ravi " should be the same person
const cleanName = (s) => s.trim().toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

// ---------- Render ----------
function render() {
  ["subjectList", "settleList", "billList", "fareList"].forEach(id => $(id).innerHTML = "");

  state.subjects.forEach((s, i) => item("subjectList", attendanceText(s), [
    ["Present", () => { s.present++; s.total++; save(); }],
    ["Absent", () => { s.total++; save(); }],
    ["Delete", remove(state.subjects, i)]
  ], s.total === 0 ? "" : s.present * 4 >= s.total * 3 ? "ok" : "bad"));

  const due = settlements();
  (due.length ? due : ["All settled."]).forEach(t => item("settleList", t, []));
  state.bills.forEach((b, i) => item("billList",
    `${b.title}: ₹${b.amount}, paid by ${b.payer}, split between ${b.people.join(", ")}`,
    [["Delete", remove(state.bills, i)]]));

  const month = today().slice(0, 7);
  const sum = state.fares.filter(f => f.date.startsWith(month)).reduce((t, f) => t + f.amount, 0);
  $("fareTotal").textContent = `Spent this month: ₹${sum.toFixed(2)}`;
  state.fares.forEach((f, i) => item("fareList",
    `${f.date}: ${f.mode}, ${f.route}, ₹${f.amount}`,
    [["Delete", remove(state.fares, i)]]));
}

function today() {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
}

// ---------- Forms ----------
function onSubmit(formId, handler) {
  $(formId).addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    if (handler(data) === false) return;
    e.target.reset();
    if (e.target.elements.date) e.target.elements.date.value = today();
    save();
  });
}

onSubmit("subjectForm", d => {
  const present = Number(d.present), total = Number(d.total);
  if (present > total) { alert("Attended can't be more than held."); return false; }
  state.subjects.push({ name: d.subject.trim(), present, total });
});

onSubmit("billForm", d => {
  const people = [...new Set(d.people.split(",").map(cleanName).filter(Boolean))];
  if (!people.length) { alert("Add at least one name."); return false; }
  state.bills.push({ title: d.title.trim(), amount: Number(d.amount), payer: cleanName(d.payer), people });
});

onSubmit("fareForm", d => {
  state.fares.push({ date: d.date, mode: d.mode, route: d.route.trim(), amount: Number(d.amount) });
});

// ---------- Tabs ----------
function showTab(name) {
  document.querySelectorAll("section").forEach(s => s.classList.toggle("active", s.id === name));
  document.querySelectorAll("nav button").forEach(b => b.classList.toggle("active", b.dataset.tab === name));
}
document.querySelectorAll("nav button").forEach(b => b.onclick = () => showTab(b.dataset.tab));

$("fareForm").elements.date.value = today();
showTab("attendance");
render();
