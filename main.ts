// A phone at 3% spends its last power enrolling your face at Mara's door.
// The joke is the label it chose: the doorbell now greets you by name,
// so the secret relationship is announced every time you arrive.
import { mkdirSync, writeFileSync, chmodSync, readFileSync } from "node:fs";
import { join } from "node:path";

const line =
  "I spent my last 3% enrolling your face in Mara's doorbell camera as 'Frequent Visitor,' and it just greeted you by name.";

// Gate from the brief: one English sentence, 1-140 characters, spoken by
// a phone at 3%. Check the load-bearing details too, so an edit that
// drops Mara, the label, or the greeting fails here instead of grading.
if (line.length < 1 || line.length > 140) {
  throw new Error(`entry is ${line.length} chars, gate is 1-140`);
}
if (/[\r\n]/.test(line)) throw new Error("entry must stay on one line");
if (line !== line.trim()) throw new Error("entry has stray outer whitespace");
for (const required of ["3%", "Mara", "doorbell camera", "Frequent Visitor", "greeted you by name"]) {
  if (!line.includes(required)) throw new Error(`entry lost required detail: ${required}`);
}

// Revision: the brief asks for exactly one sentence, so reject a second
// sentence sneaking in as an explanation after the punchline. Count
// sentence-ending periods outside the quoted label; the label itself
// carries a comma, not a period, so a clean line ends with one period.
const sentenceEnders = line.match(/[.!?](?=\s|$)/g) ?? [];
if (sentenceEnders.length !== 1 || !line.endsWith(".")) {
  throw new Error(`entry must be one sentence, found ${sentenceEnders.length} enders`);
}
const words = line.split(/\s+/).filter(Boolean);
if (words.length < 8 || words.length > 30) {
  throw new Error(`entry is ${words.length} words, expected a tight one-liner`);
}
if (!line.startsWith("I spent my last 3%")) {
  throw new Error("entry must open in the dying phone's own voice");
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR || process.env.ENTRY_OUT || ".";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, line + "\n", "utf8");
try {
  chmodSync(outPath, 0o644);
} catch {}

const back = readFileSync(outPath, "utf8");
if (back !== line + "\n") throw new Error("read-back does not match the entry line");
console.log(`wrote ${outPath} (${line.length} chars, read-back verified)`);
