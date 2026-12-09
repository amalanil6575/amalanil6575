import {readFileSync} from "node:fs";
import {decision, shelves} from "./model.mjs";

function check(file) {
  if (file?.sample !== "Fictional stockroom handoff" || !Array.isArray(file.rows) ||
      file.rows.length !== shelves.length) throw Error("Expected the complete bundled stockroom handoff.");
  const rows = new Map(file.rows.map(row => [row?.id, row]));
  const lines = [];
  for (const source of shelves) {
    const row = rows.get(source.id);
    if (!row || Object.keys(source).some(key => row[key] !== source[key]))
      throw Error("Missing or changed source observation at " + source.id);
    const expected = decision(source, row.side, row.reason);
    if (Object.keys(row).length !== Object.keys(expected).length ||
        Object.entries(expected).some(([key, value]) => row[key] !== value))
      throw Error("Inconsistent decision at " + source.id);
    lines.push(source.id + ": " + row.value + " (" + row.rule + ")");
    if (row.side) lines.push("  Started " + row.base + "; A saw " + row.left + "; B saw " + row.right +
      ". Selected copy " + (row.side === "left" ? "A" : "B") + ". Reason: " + JSON.stringify(row.reason));
  }
  return lines.join("\n");
}

try {
  if (process.argv.length !== 3) throw Error("Usage: node check-handoff.mjs FILE.json");
  const report = check(JSON.parse(readFileSync(process.argv[2] === "-" ? 0 : process.argv[2], "utf8")));
  console.log(report);
} catch (error) {
  console.error("Handoff check failed.", error.message);
  process.exitCode = 1;
}
