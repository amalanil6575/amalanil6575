import {shelves, reconcile, decision} from "./model.mjs";

import {preview} from "./copies.mjs";
const form = document.querySelector("#review");
let active = shelves;
let metadata = {sample:"Fictional stockroom handoff"};
function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}
function render() {
  document.querySelector("#rows").replaceChildren();
  for (const row of active) {
    const group = document.createElement("fieldset");
    const {value, rule} = reconcile(row);
    group.append(element("legend", "Shelf " + row.id + " · " + rule),
      element("p", "Starting value: " + row.base + " · Copy A: " + row.left + " · Copy B: " + row.right));
    if (value === null) {
      for (const [side, name] of [["left","A"], ["right","B"]]) {
        const label = element("label", " Keep copy " + name + " · " + row[side]);
        const input = document.createElement("input");
        Object.assign(input, {type:"radio", name:"choice:" + row.id, value:side, required:true});
        label.prepend(input);
        group.append(label);
      }
      const label = element("label", "Reason for this decision");
      const note = document.createElement("textarea");
      Object.assign(note, {name:"reason:" + row.id, required:true, maxLength:500});
      note.oninput = () => note.setCustomValidity("");
      label.append(note);
      group.append(label);
    } else group.append(element("p", "Accepted value: " + value));
    document.querySelector("#rows").append(group);
  }
}
render();
form.onsubmit = event => {
  event.preventDefault();
  const data = new FormData(form);
  const rows = [];
  for (const row of active) {
    const reason = data.get("reason:" + row.id) ?? "";
    if (reconcile(row).value === null && !reason.trim()) {
      const note = form.elements.namedItem("reason:" + row.id);
      note.setCustomValidity("Enter a reason before downloading.");
      note.reportValidity();
      return;
    }
    rows.push(decision(row, data.get("choice:" + row.id), reason));
  }
  download({...metadata, rows}, "field-accord-handoff.json");
  document.querySelector("#status").textContent = "Reviewed handoff prepared for download.";
};

function download(record, filename) {
  const blob = new Blob([JSON.stringify(record)], {type:"application/json"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

import {check, checkCustom} from "./report.mjs";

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

const feedback = document.querySelector("#feedback");
async function readInput(id) {
  const file = document.getElementById(id).files[0];
  const limit = id === "handoff" ? 8388608 : 65536;
  if (!file || file.size > limit) throw Error("Select a valid file for " + id + " within the displayed limit.");
  return JSON.parse(new TextDecoder("utf-8", {fatal:true}).decode(await file.arrayBuffer()));
}

let request = 0;
for (const input of document.querySelectorAll("#base, #left, #right, #handoff")) {
  input.onchange = () => {
    request++;
    feedback.textContent = "";
  };
}
async function run(ids, verify = false) {
  const version = ++request;
  try {
    feedback.textContent = "";
    const files = await Promise.all(ids.map(readInput));
    const handoff = verify ? await readInput("handoff") : null;
    const result = await preview(files);
    if (version !== request) return;
    if (verify) {
      const summary = checkCustom(handoff, files[0].revision, result);
      feedback.textContent = "Consistent with all three inputs.\n\n" + summary;
      return;
    }
    if (ids.length === 1) {
      if (new Blob([JSON.stringify(result)]).size > 65536) throw Error("Reduce the base to fit the working copy limit.");
      download(result, "working-copy.json");
      feedback.textContent = "Duplicate the downloaded file before editing.";
      return;
    }
    active = result.rows.map(({id,base,left,right}) => ({id,base,left,right}));
    metadata = {revision:files[0].revision, baseline:result.baseline};
    render();
    document.querySelector("#status").textContent = "";
    const title = document.querySelector("#title");
    title.textContent = metadata.revision + " · " + result.reviewRequired + " to review";
    feedback.textContent = "Comparison ready. Custom exports can be read in a text editor.";
    title.focus();
  } catch (error) {
    if (version === request) feedback.textContent = "Review unchanged. " + error.message;
  }
}
document.querySelector("#prepare").onclick = () => run(["base"]);
document.querySelector("#compare").onclick = () => run(["base","left","right"]);
document.querySelector("#verify").onclick = () => run(["base","left","right"], true);

const demoButton = document.querySelector("#demo-run");
demoButton.addEventListener("click", async () => {
  const output = document.querySelector("#demo-result");
  demoButton.disabled = true;
  output.textContent = "Checking the four example files…";
  try {
    const paths = ["example-base.json", "demo/copy-a.json", "demo/copy-b.json", "demo/handoff.json"];
    const [base, left, right, handoff] = await Promise.all(paths.map(async path => {
      const response = await fetch(path);
      if (!response.ok) throw Error("Example file unavailable");
      return response.json();
    }));
    const comparison = await preview([base, left, right]);
    output.textContent = checkCustom(handoff, base.revision, comparison);
  } catch {
    output.textContent = "The example could not be verified. Reload and try again.";
  } finally {
    demoButton.disabled = false;
  }
});
