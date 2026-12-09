import {openSync, closeSync, readSync} from "node:fs";
import {createHash} from "node:crypto";
import {reconcile} from "./model.mjs";

const statuses = new Set(["Ready", "Pending", "Blocked"]);
const identifier = /^[A-Za-z0-9_-]{1,48}$/;

function load(path) {
  const fd = openSync(path, "r");
  const bytes = Buffer.alloc(65537);
  let size = 0;
  try {
    while (size < bytes.length) {
      const count = readSync(fd, bytes, size, bytes.length - size, null);
      if (!count) break;
      size += count;
    }
  } finally {
    closeSync(fd);
  }
  if (size > 65536) throw Error("File exceeds 64 KiB");
  try {
    return JSON.parse(new TextDecoder("utf-8", {fatal:true}).decode(bytes.subarray(0, size)));
  } catch {
    throw Error("Expected UTF-8 JSON");
  }
}

function index(file, fields) {
  if (!file || Object.keys(file).length !== fields.length ||
      !fields.every(key => Object.hasOwn(file, key)) ||
      !Array.isArray(file.rows) || !file.rows.length) throw Error("Invalid checklist structure");
  const rows = new Map();
  for (const row of file.rows) {
    if (!row || Object.keys(row).length !== 2 || typeof row.id !== "string" ||
        !identifier.test(row.id) || !statuses.has(row.value)) throw Error("Invalid item or status");
    if (rows.has(row.id)) throw Error("Duplicate item ID");
    rows.set(row.id, row.value);
  }
  return rows;
}

function preview(paths) {
  if (![1,3].includes(paths.length)) throw Error("Supply BASE.json optionally followed by A.json B.json");
  const base = load(paths[0]);
  const original = index(base, ["revision","rows"]);
  if (typeof base.revision !== "string" || !identifier.test(base.revision)) throw Error("Invalid revision");
  const sorted = [...original].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0);
  const digest = createHash("sha256").update(JSON.stringify([base.revision, sorted])).digest("hex");
  if (paths.length === 1) return {baseline:digest, rows:base.rows};

  const copies = paths.slice(1).map(path => {
    const file = load(path);
    const rows = index(file, ["baseline","rows"]);
    if (file.baseline !== digest) throw Error("Baseline mismatch");
    if (rows.size !== original.size || sorted.some(([id]) => !rows.has(id)))
      throw Error("Item set differs from baseline");
    return rows;
  });
  const rows = sorted.map(([id, base]) => {
    const row = {id, base, left:copies[0].get(id), right:copies[1].get(id)};
    return {...row, ...reconcile(row)};
  });
  return {baseline:digest, reviewRequired:rows.filter(row => row.value === null).length, rows};
}

try {
  console.log(JSON.stringify(preview(process.argv.slice(2)), null, 2));
} catch (error) {
  console.error(error.code || error.message);
  process.exitCode = 1;
}
