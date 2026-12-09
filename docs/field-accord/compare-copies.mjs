import {openSync, closeSync, readSync} from "node:fs";
import {preview} from "./copies.mjs";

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


try {
  console.log(JSON.stringify(await preview(process.argv.slice(2).map(load)), null, 2));
} catch (error) {
  console.error(error.code || error.message);
  process.exitCode = 1;
}
