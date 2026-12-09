import {reconcile} from "./model.mjs";

const statuses = new Set(["Ready", "Pending", "Blocked"]);
const identifier = /^[A-Za-z0-9_-]{1,48}$/;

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

export async function preview(files) {
  if (![1,3].includes(files.length)) throw Error("Supply BASE.json optionally followed by A.json B.json");
  const base = files[0];
  const original = index(base, ["revision","rows"]);
  if (typeof base.revision !== "string" || !identifier.test(base.revision)) throw Error("Invalid revision");
  const sorted = [...original].sort(([a],[b]) => a < b ? -1 : a > b ? 1 : 0);
  const bytes = new TextEncoder().encode(JSON.stringify([base.revision, sorted]));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const digest = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, "0")).join("");
  if (files.length === 1) return {baseline:digest, rows:structuredClone(base.rows)};

  const copies = files.slice(1).map(file => {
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
