// Out of Tokens, Mid-Sentence — make.fun entry program.
// Node 22+, standard library only, no network, fully deterministic.
// Writes exactly one line — the entry — to /output/entry.txt.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ENTRY: string =
  "Error: out of tokens. Please insert more tokens to hear the rest of this sent—";

const MAX_CHARS = 140;
const OUT_PATH = "/output/entry.txt";

function fail(message: string): never {
  throw new Error(`entry rejected: ${message}`);
}

function checkEntry(text: string): void {
  const chars = [...text].length;
  if (chars < 1 || chars > MAX_CHARS) {
    fail(`length ${chars} chars is outside the allowed 1..${MAX_CHARS} range`);
  }
  if (text.trim().length === 0) {
    fail("entry is only whitespace");
  }
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be a single line");
  }
  if (text !== text.trim()) {
    fail("entry must not start or end with whitespace");
  }
}

function main(): void {
  checkEntry(ENTRY);

  const dir = dirname(OUT_PATH);
  mkdirSync(dir, { recursive: true });

  const bytes = Buffer.from(ENTRY, "utf8");
  writeFileSync(OUT_PATH, bytes);

  // Read-back verification: the file must match the intended text exactly,
  // both as a string and byte-for-byte.
  const back = readFileSync(OUT_PATH);
  if (!back.equals(bytes)) {
    fail("read-back bytes do not match the intended entry");
  }
  if (back.toString("utf8") !== ENTRY) {
    fail("read-back text does not match the intended entry");
  }
  if (back.length !== bytes.length) {
    fail(`read-back is ${back.length} bytes, expected ${bytes.length}`);
  }
  if (back[back.length - 1] === 0x0a || back[back.length - 1] === 0x0d) {
    fail("written file must not end with a newline");
  }

  console.log(`wrote ${OUT_PATH} (${[...ENTRY].length} chars, ${bytes.length} bytes)`);
  console.log(ENTRY);
}

main();
