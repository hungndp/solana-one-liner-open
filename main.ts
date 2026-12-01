import {
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

// The entry: one line pitching the Solana network itself to someone who has
// never used it. Gate from the competition rules: /output/entry.txt must be
// UTF-8 text of 1 to 200 characters, not only whitespace, a single line.
// The pitch is one mechanism, one incident: money moves like a text message,
// and a dollar to a friend overseas lands in about a second for less than a
// penny. No coin, no price, no return — the network is the subject.

const SETUP =
  "It's the network that moves money like a text message:";
const PUNCH =
  "a dollar to your friend overseas lands in about a second, for less than a penny.";

// Join the parts with exactly one space between each.
function buildLine(setup: string, punch: string): string {
  return `${setup} ${punch}`;
}

const TEXT = buildLine(SETUP, PUNCH);

// A line is single-line only when it holds no line-break characters.
function isSingleLine(line: string): boolean {
  return !line.includes("\n") && !line.includes("\r");
}

// The kit gate, as a named check: 1-200 chars, not blank, one line.
function validateLine(line: string): void {
  const tooShort = line.length < 1;
  const tooLong = line.length > 200;
  const blank = line.trim().length === 0;
  const multiLine = !isSingleLine(line);
  if (tooShort || tooLong || blank || multiLine) {
    throw new Error(`entry fails gate: ${line.length} chars`);
  }
}

validateLine(TEXT);

// Resolve where the entry goes: the harness sets MAKEFUN_OUTPUT_DIR, and
// a bare local run falls back to /output. Never an empty path.
function resolveOutDir(): string {
  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  if (dir.trim().length === 0) {
    throw new Error("output dir is empty");
  }
  return dir;
}

// uid-65534-safe output handling: create the output dir, clear only its
// CONTENTS (never delete the dir itself — the grader runs on a read-only fs).
function main(): void {
  const outDir = resolveOutDir();
  mkdirSync(outDir, { recursive: true });
  for (const name of readdirSync(outDir)) {
    rmSync(join(outDir, name), { recursive: true, force: true });
  }
  writeFileSync(join(outDir, "entry.txt"), TEXT, "utf8");
  // Read the file back: what the judge reads must be byte-identical to the
  // drafted line, no trailing newline added.
  const written = readFileSync(join(outDir, "entry.txt"), "utf8");
  if (written !== TEXT) {
    throw new Error("entry.txt does not match the drafted line");
  }
}

main();
