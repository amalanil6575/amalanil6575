const test = require("node:test");
const assert = require("node:assert/strict");
const {compareVisit} = require("./visit.js");
const old = {observed:"2026-12-06T18:17:45Z", stories:[{id:1, points:10, comments:4},{id:2, points:0, comments:0}]};
const fresh = {observed:"2026-12-07T13:41:55Z", stories:[{id:1, points:9, comments:6},{id:3, points:2, comments:0}]};
function storage() {
  const data = new Map();
  return {getItem:k => data.get(k), setItem:(k,v) => data.set(k,v)};
}
test("two visits compare shared IDs and distinguish membership from deltas", () => {
  const db = storage();
  assert.match(compareVisit(old, db).message, /First visit/);
  const result = compareVisit(fresh, db);
  assert.match(result.message, /1 newly observed · 1 seen in both · 1 absent/);
  assert.equal(result.labels.get(1), "-1 points · +2 comments since your visit");
  assert.match(result.labels.get(3), /Newly observed/);
  assert.match(compareVisit(old, db).message, /older/);
  assert.match(compareVisit(fresh, db).message, /already seen/);
});
test("corrupt and blocked storage leave launches usable", () => {
  assert.match(compareVisit(old, undefined).message, /unavailable/);
  assert.match(compareVisit(old, {getItem:() => "?", setItem(){}}).message, /First visit/);
});
