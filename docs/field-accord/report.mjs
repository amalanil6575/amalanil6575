import {decision, shelves} from "./model.mjs";

export function check(file) {
  if (file?.sample !== "Fictional stockroom handoff" || !Array.isArray(file.rows) ||
      file.rows.length !== shelves.length) throw Error("Expected the complete bundled stockroom handoff.");
  return checkRows(file, shelves);
}

export function checkCustom(file, revision, comparison) {
  if (file?.revision !== revision || file.baseline !== comparison.baseline ||
      Object.keys(file).length !== 3) throw Error("Handoff revision or fingerprint mismatch.");
  if (!Array.isArray(file.rows) || file.rows.length !== comparison.rows.length)
    throw Error("Incomplete or extra handoff rows.");
  const sources = comparison.rows.map(({id, base, left, right}) => ({id, base, left, right}));
  return checkRows(file, sources);
}

function checkRows(file, sources) {
  const rows = new Map(file.rows.map(row => [row?.id, row]));
  const lines = [];
  for (const source of sources) {
    const row = rows.get(source.id);
    if (!row || Object.keys(source).some(key => row[key] !== source[key]))
      throw Error("Missing or changed source observation at " + source.id);
    if (row.reason !== undefined && (typeof row.reason !== "string" || row.reason.length > 500))
      throw Error("Invalid reason at " + source.id);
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
