// One sentence that makes a stranger smile.
// Writes the entry to $MAKEFUN_OUTPUT_DIR/entry.txt (fallback /output/entry.txt).
// Runs on Node 22 (TypeScript stripped natively).

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SENTENCE =
  "You have the kind of smile that makes a bad day feel like it showed up at the wrong address.";

function fail(message: string): never {
  console.error(`verification failed: ${message}`);
  process.exit(1);
}

// --- Original verification stage (written for this entry) ---
// The gate requires UTF-8 text of 1-280 characters, a single sentence,
// no links, no wallet addresses, and no surrounding whitespace.
const chars = [...SENTENCE];

if (chars.length < 1 || chars.length > 280) {
  fail(`sentence is ${chars.length} characters, must be 1-280`);
}

if (SENTENCE !== SENTENCE.trim()) {
  fail("sentence has leading or trailing whitespace");
}

if (SENTENCE.includes("\n") || SENTENCE.includes("\r")) {
  fail("sentence must be a single line");
}

// Exactly one sentence: one terminal period, no other sentence-ending
// punctuation that would split it into two sentences.
const terminators = SENTENCE.match(/[.!?]/g) ?? [];
if (terminators.length !== 1 || !SENTENCE.endsWith(".")) {
  fail("sentence must end with exactly one sentence terminator");
}

// No links: reject URL schemes, www. prefixes, and bare domains.
if (/(?:https?:\/\/|www\.|[a-z0-9-]+\.[a-z]{2,}(?:\/|\s|$))/i.test(SENTENCE)) {
  fail("sentence contains a link");
}

// No wallet-like addresses: reject long hex/base58 strings and 0x addresses.
if (/\b0x[0-9a-fA-F]{20,}\b/.test(SENTENCE)) {
  fail("sentence contains a wallet-like address");
}
if (/\b[1-9A-HJ-NP-Za-km-z]{32,44}\b/.test(SENTENCE)) {
  fail("sentence contains a wallet-like address");
}

// No whitespace-only content.
if (SENTENCE.trim().length === 0) {
  fail("sentence is empty or whitespace only");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output/entry.txt";
const outPath = outDir.endsWith("entry.txt") ? outDir : join(outDir, "entry.txt");
mkdirSync(join(outPath, ".."), { recursive: true });
writeFileSync(outPath, SENTENCE, "utf8");

// Revision: verify what was written — read the file back and compare it
// byte-for-byte with the verified sentence, so a partial or altered write
// can never pass silently.
const written = readFileSync(outPath, "utf8");
if (written !== SENTENCE) {
  fail("written output differs from the verified sentence");
}
console.log(`wrote ${chars.length}-character sentence to ${outPath}`);
