"use strict";
const visitKey = "launch-ledger.observation.v1";

function observation(snapshot) {
  if (!Number.isFinite(Date.parse(snapshot?.observed)) || !Array.isArray(snapshot.stories) ||
      !snapshot.stories.length || snapshot.stories.length > 100) throw Error("Invalid observation");
  const ids = new Set();
  const stories = snapshot.stories.map(({id, points, comments}) => {
    if (![id, points, comments].every(n => Number.isSafeInteger(n) && n >= 0) || !id || ids.has(id))
      throw Error("Invalid story metrics");
    ids.add(id);
    return {id, points, comments};
  });
  return {observed: snapshot.observed, stories};
}

function compareVisit(snapshot, storage) {
  const current = observation(snapshot);
  let prior;
  try { prior = observation(JSON.parse(storage.getItem(visitKey))); } catch {}
  const labels = new Map();
  if (prior && Date.parse(prior.observed) >= Date.parse(current.observed)) {
    const same = Date.parse(prior.observed) === Date.parse(current.observed);
    return {labels, message: same ? "You have already seen this observation." :
      "Showing an older observation. Your newer comparison baseline is preserved."};
  }
  let message = "First visit on this browser. Return after a refresh to compare launches.";
  if (prior) {
    const before = new Map(prior.stories.map(row => [row.id, row]));
    let shared = 0;
    const signed = n => n > 0 ? "+" + n : String(n);
    for (const row of current.stories) {
      const old = before.get(row.id);
      if (old) {
        shared++;
        labels.set(row.id, signed(row.points - old.points) + " points · " +
          signed(row.comments - old.comments) + " comments since your visit");
      } else labels.set(row.id, "Newly observed in this sample");
    }
    message = "Since " + new Date(prior.observed).toISOString().replace("T", " ").slice(0, 19) +
      " UTC · " + (current.stories.length - shared) + " newly observed · " + shared +
      " seen in both · " + (prior.stories.length - shared) + " absent from this sample.";
  }
  try { storage.setItem(visitKey, JSON.stringify(current)); }
  catch { message = prior ? message + " This observation could not be saved." :
    "Browser storage unavailable. Visit comparisons require local storage."; }
  return {labels, message};
}

if (typeof module !== "undefined") module.exports = {compareVisit};
