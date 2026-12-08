const {compareVisit} = require("./visit.js");
const {execFileSync} = require("node:child_process");
const revision = "96245cf6e703718869740f70ae1e06a9268098de";
function snapshot(file) {
  return JSON.parse(execFileSync("git", ["show", revision + ":docs/launch/data/" + file]));
}
let saved;
const browser = {getItem: () => saved, setItem: (_, value) => { saved = value; }};
const first = snapshot("history/2026-12-06T181745_0000.json");
const second = snapshot("snapshot.json");
for (const sample of [first, second, second]) {
  const result = compareVisit(sample, browser);
  console.log(sample.observed);
  console.log(result.message);
  if (result.labels.has(50734761)) console.log("Story 50734761:", result.labels.get(50734761));
}
