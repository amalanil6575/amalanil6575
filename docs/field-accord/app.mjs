import {shelves, reconcile, decision} from "./model.mjs";

const form = document.querySelector("form");
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
for (const row of shelves) {
  const group = document.createElement("fieldset");
  const {value, rule} = reconcile(row);
  group.append(element("legend", "Shelf " + row.id + " · " + rule),
    element("p", "Starting value: " + row.base + " · Copy A: " + row.left + " · Copy B: " + row.right));
  if (value === null) {
    for (const [side, name] of [["left","A"], ["right","B"]]) {
      const label = element("label", " Keep copy " + name + " · " + row[side]);
      const input = document.createElement("input");
      Object.assign(input, {type:"radio", name:row.id, value:side, required:true});
      label.prepend(input);
      group.append(label);
    }
    const label = element("label", "Reason for this decision");
    const note = document.createElement("textarea");
    Object.assign(note, {name:row.id + "-reason", required:true, maxLength:500});
    note.oninput = () => note.setCustomValidity("");
    label.append(note);
    group.append(label);
  } else group.append(element("p", "Accepted value: " + value));
  document.querySelector("#rows").append(group);
}
form.onsubmit = event => {
  event.preventDefault();
  const data = new FormData(form);
  const rows = [];
  for (const row of shelves) {
    const reason = data.get(row.id + "-reason") ?? "";
    if (reconcile(row).value === null && !reason.trim()) {
      const note = form.elements.namedItem(row.id + "-reason");
      note.setCustomValidity("Enter a reason before downloading.");
      note.reportValidity();
      return;
    }
    rows.push(decision(row, data.get(row.id), reason));
  }
  const blob = new Blob([JSON.stringify({sample:"Fictional stockroom handoff", rows}, null, 2)], {type:"application/json"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "field-accord-handoff.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  document.querySelector("#status").textContent = "Reviewed handoff prepared for download.";
};

import {check} from "./report.mjs";

const saved = document.querySelector("#saved");
const report = document.querySelector("#report");
let selection = 0;
saved.addEventListener("change", async () => {
  const version = ++selection;
  const file = saved.files[0];
  report.textContent = "";
  if (!file) return;
  if (file.size > 65536) {
    report.textContent = "Choose a handoff smaller than or equal to 64 KiB.";
    return;
  }
  try {
    const text = await file.text();
    if (version !== selection) return;
    report.textContent = "Consistent with the stockroom sample.\n\n" + check(JSON.parse(text));
  } catch (error) {
    if (version !== selection) return;
    report.textContent = error instanceof SyntaxError ? "Invalid JSON. Choose the original download." :
      "Could not verify this handoff. " + error.message;
  }
});
