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
