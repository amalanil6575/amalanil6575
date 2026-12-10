import test from "node:test";
import assert from "node:assert/strict";
import {shelves, reconcile, decision} from "./model.mjs";
test("all 27 three-state combinations match the independent changed-values rule", () => {
  for (const base of ["Pending","Ready","Blocked"])
    for (const left of ["Pending","Ready","Blocked"])
      for (const right of ["Pending","Ready","Blocked"]) {
        const changed = new Set([left,right].filter(x => x !== base));
        assert.equal(reconcile({base,left,right}).value, changed.size > 1 ? null : [...changed][0] ?? base);
      }
});
test("export retains both observations and requires an explicit decision", () => {
  const row = shelves[0];
  assert.throws(() => decision(row,"left","  "));
  assert.throws(() => decision(row,"other","checked"));
  assert.deepEqual(decision(row,"right"," checked "), {...row,value:"Blocked",rule:"Coordinator decision",side:"right",reason:"checked"});
});

import {spawnSync} from "node:child_process";
import {readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";

test("offline checker reconstructs the exported sample and rejects inconsistent records", () => {
  const fixture = JSON.parse(readFileSync(new URL("./example-handoff.json", import.meta.url)));
  const script = fileURLToPath(new URL("./check-handoff.mjs", import.meta.url));
  function run(file) {
    return spawnSync(process.execPath, [script, "-"], {input:JSON.stringify(file), encoding:"utf8"});
  }
  const valid = run(fixture);
  assert.equal(valid.status, 0, valid.stderr);
  assert.match(valid.stdout, /Selected copy B/);
  for (const edit of [
    file => file.rows.pop(),
    file => file.rows[1] = file.rows[0],
    file => file.rows[0].value = "Ready",
    file => file.rows[0].right = "Ready",
    file => file.rows[0].reason = " ",
    file => file.rows[2].side = "left"
  ]) {
    const modified = structuredClone(fixture);
    edit(modified);
    assert.equal(run(modified).status, 1);
  }
});

import {mkdtempSync, writeFileSync, rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";

test("compare two offline copies by ID and refuse incompatible files before output", t => {
  const dir = mkdtempSync(join(tmpdir(), "accord-"));
  t.after(() => rmSync(dir, {recursive:true, force:true}));
  const script = fileURLToPath(new URL("./compare-copies.mjs", import.meta.url));
  const base = JSON.parse(readFileSync(new URL("./example-base.json", import.meta.url)));
  function run(...files) {
    const paths = files.map((file, i) => {
      const path = join(dir, i + ".json");
      writeFileSync(path, typeof file === "string" ? file : JSON.stringify(file));
      return path;
    });
    return spawnSync(process.execPath, [script, ...paths], {encoding:"utf8"});
  }
  const a = JSON.parse(run(base).stdout);
  const b = structuredClone(a);
  a.rows[0].value = "Ready";
  b.rows[0].value = "Blocked";
  b.rows[1].value = "Ready";
  b.rows.reverse();
  base.rows.reverse();
  const result = JSON.parse(run(base,a,b).stdout);
  assert.equal(result.reviewRequired, 1);
  assert.equal(result.rows[0].value, null);
  assert.equal(result.rows[1].value, "Ready");
  for (const bad of [
    {...b, baseline:"different"}, {...b, rows:[b.rows[0]]},
    {...b, rows:[b.rows[0],b.rows[0]]},
    {...b, rows:[b.rows[0],{id:"X",value:"Pending"}]},
    {...b, rows:[b.rows[0],{id:"A1",value:"maybe"}]},
    "{", " ".repeat(65537)
  ]) {
    const failed = run(base,a,bad);
    assert.equal(failed.status, 1);
    assert.equal(failed.stdout, "");
  }
  assert.match(run({...base,revision:"stockroom-02"},a,b).stderr,/Baseline mismatch/);
});

import {preview} from "./copies.mjs";
import {checkCustom} from "./report.mjs";

test("custom handoffs must match the revision, originals and decision rules", async () => {
  const base = JSON.parse(readFileSync(new URL("./example-base.json", import.meta.url)));
  const a = await preview([base]);
  const b = structuredClone(a);
  a.rows[0].value = "Ready";
  b.rows[0].value = "Blocked";
  const comparison = await preview([base, a, b]);
  const rows = comparison.rows.map(({id, base, left, right}) =>
    decision({id, base, left, right}, "right", "Second count"));
  const file = {revision:base.revision, baseline:a.baseline, rows:rows.reverse()};
  const verify = data => checkCustom(data, base.revision, comparison);
  assert.match(verify(file), /Selected copy B/);
  for (const mutate of [
    x => x.revision = "wrong",
    x => x.baseline = "wrong",
    x => x.rows.pop(),
    x => x.rows[0] = x.rows[1],
    x => x.rows[1].left = "Blocked",
    x => x.rows[1].value = "Ready",
    x => x.rows[1].reason = " ",
    x => x.rows[0].rule = "Coordinator decision"
  ]) {
    const copy = structuredClone(file);
    mutate(copy);
    assert.throws(() => verify(copy));
  }
});

test("the four downloadable demo files reproduce the published handoff", async () => {
  const files = ["example-base.json","demo/copy-a.json","demo/copy-b.json","demo/handoff.json"];
  const [base, left, right, handoff] = files.map(path =>
    JSON.parse(readFileSync(new URL(path, import.meta.url))));
  const comparison = await preview([base, left, right]);
  assert.equal(comparison.reviewRequired, 1);
  const report = checkCustom(handoff, base.revision, comparison);
  assert.match(report, /A1: Blocked/);
  assert.match(report, /B2: Ready/);
  handoff.rows.find(row => row.id === "A1").value = "Ready";
  assert.throws(() => checkCustom(handoff, base.revision, comparison));
});
