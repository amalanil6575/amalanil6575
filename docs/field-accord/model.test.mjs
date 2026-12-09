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
