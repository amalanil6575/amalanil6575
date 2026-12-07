"use strict";
const byId = id => document.getElementById(id);
let stories = [];
let visitLabels = new Map();
let loaded = false;
const utc = seconds => new Date(seconds * 1000).toISOString().slice(0, 10);
const freshness = observed => {
  const age = Math.max(0, Date.now() - new Date(observed).getTime());
  const hours = Math.floor(age / 3600000);
  return hours < 24 ? `Observed ${hours}h ago` : `Observed ${Math.floor(hours / 24)}d ago`;
};
function render() {
  if (!loaded) return;
  const term = byId("query").value.trim().toLowerCase();
  const order = byId("order").value;
  const matches = stories.filter(row => row.title.toLowerCase().includes(term));
  if (order !== "feed") matches.sort((a, b) => b[order] - a[order]);
  const list = document.createDocumentFragment();
  for (const row of matches) {
    const item = document.createElement("li");
    const link = document.createElement("a");
    link.textContent = row.title.replace(/^show hn:\s*/i, "");
    link.href = "https://news.ycombinator.com/item?id=" + encodeURIComponent(row.id);
    const meta = document.createElement("div");
    meta.className = "meta";
    meta.textContent = utc(row.published) + " · " + row.points + " points · " + row.comments + " comments";
    if (visitLabels.has(row.id)) meta.textContent += " · " + visitLabels.get(row.id);
    item.append(link, meta);
    list.append(item);
  }
  byId("rows").replaceChildren(list);
  byId("status").textContent = matches.length ? matches.length + " of " + stories.length + " launches" : "No matching launches. Try a different title.";
}
async function readSnapshot(url) {
  const response = await fetch(url, {cache: "no-cache", signal: AbortSignal.timeout(6500)});
  if (!response.ok) throw Error("Snapshot unavailable");
  const data = await response.json();
  if (!Array.isArray(data.stories) || !data.stories.length || !Number.isFinite(Date.parse(data.observed))) {
    throw Error("Invalid snapshot");
  }
  return data;
}
async function start() {
  try {
    const local = "./data/snapshot.json";
    const remote = "https://raw.githubusercontent.com/amalanil6575/amalanil6575/main/docs/launch/data/snapshot.json";
    const isLocal = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
    const snapshot = isLocal ? await readSnapshot(local) : await readSnapshot(remote).catch(() => readSnapshot(local));
    let storage;
    try { storage = window.localStorage; } catch {}
    const visit = compareVisit(snapshot, storage);
    visitLabels = visit.labels;
    byId("visit").textContent = visit.message;
    stories = snapshot.stories;
    const observed = new Date(snapshot.observed);
    byId("sample").textContent = stories.length;
    byId("comments").textContent = stories.reduce((sum, row) => sum + row.comments, 0);
    byId("date").textContent = observed.toISOString().slice(0, 16).replace("T", " ");
    byId("freshness").textContent = freshness(snapshot.observed) + " · official HN API snapshot";
    loaded = true;
    render();
  } catch {
    byId("status").textContent = "Snapshot unavailable. Reload the page or visit the data source.";
  }
}
byId("query").addEventListener("input", render);
byId("order").addEventListener("change", render);
start();
