import {readFileSync} from "node:fs";
import {check} from "./report.mjs";

try {
  if (process.argv.length !== 3) throw Error("Usage: node check-handoff.mjs FILE.json");
  const report = check(JSON.parse(readFileSync(process.argv[2] === "-" ? 0 : process.argv[2], "utf8")));
  console.log(report);
} catch (error) {
  console.error("Handoff check failed.", error.message);
  process.exitCode = 1;
}
