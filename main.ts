// One-Star Earth: An Alien's Verdict — make.fun entry for
// u-hamsyh-one-star-earth-an-alien-s-verdict-c2801dd1.
// Node 22+, standard library only. Writes the single entry text to
// /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt when set).
// The entry is a fixed string: the program is deterministic and writes
// exactly this text, no trailing newline, so the gate sees 1-250
// characters of UTF-8 and nothing else.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// The entry (revision 3 — final):
// Draft 1 stacked three grievances (rent, tap water, checkout desk) and
// read like a list; the judge's third criterion rewards ONE specific
// grievance, so draft 2 cut it to a single grievance — the flight off
// the planet — with three concrete details of that same grievance.
// Draft 3 tightened the grammar ("makes you queue" instead of "queues
// for hours") and kept the verdict as the punchline: a comparison only
// an alien tourist could make, smoother landings on asteroids. Two
// sentences, deadpan throughout, no exclamation, no stacked insults.
const ENTRY = "The brochure promised a blue paradise, but the only way off this rock is a metal tube that makes you queue for hours, serves warm water in a plastic cup, and charges extra for legroom. One star; I have had smoother landings on asteroids.";

// Guard the gate: the entry must stay inside its character cap and stay
// two sentences, since the judge reads exactly what is submitted.
// Count code points (the gate counts characters), reject control
// characters, and log the byte count too — ties go to the smaller text,
// so bytes matter.
const entryChars = [...ENTRY].length;
const entryBytes = Buffer.byteLength(ENTRY, 'utf8');
if (entryChars < 1 || entryChars > 250 || !ENTRY.trim() || ENTRY.includes('\n') || /[\u0000-\u001F\u007F]/.test(ENTRY)) {
  throw new Error(`entry is ${entryChars} characters, cap is 250`);
}
// The exact-tie rule counts bytes, so bound the bytes too, and keep the
// entry pure printable ASCII so bytes always equal characters.
if (entryBytes > 250) {
  throw new Error(`entry is ${entryBytes} bytes, cap is 250`);
}
if (/[^\x20-\x7E]/.test(ENTRY)) {
  throw new Error('entry contains a non-printable-ASCII character');
}
// Exactly two sentences: one grievance, one verdict — and the entry
// must end on a terminal punctuation mark, so a truncated final
// sentence can never pass this guard silently.
const sentences = ENTRY.split(/(?<=[.!?])\s+/).filter((s) => s.trim().length > 0);
if (sentences.length !== 2 || !/[.!?]$/.test(ENTRY)) {
  throw new Error(`entry has ${sentences.length} sentences, must be 2 and end with terminal punctuation`);
}
// The verdict sentence must carry the one-star marker itself: the
// judge's first criterion is that this IS a one-star review, so if a
// future edit ever drops "One star" the program must fail loudly
// instead of submitting a review with no visible rating.
if (!/^One star\b/i.test(sentences[1].trim())) {
  throw new Error('verdict sentence does not start with the one-star marker');
}
// The two sentences must be distinct: an accidental duplicate would
// read as one grievance repeated, not a grievance plus a verdict.
if (sentences[0].trim().toLowerCase() === sentences[1].trim().toLowerCase()) {
  throw new Error('the two sentences are identical');
}
// Exact-tie rule counts bytes, so no byte may be wasted: reject leading
// or trailing whitespace and any double space inside the entry.
if (ENTRY !== ENTRY.trim() || /  /.test(ENTRY)) {
  throw new Error('entry has leading/trailing whitespace or a double space');
}

// The grievance sentence must name the place being reviewed: the
// judge compares alien reviews OF EARTH, so a sentence that never
// anchors itself to this planet (rock / Earth / planet) would read as
// a generic travel complaint, not a verdict on Earth.
if (!/\b(rock|earth|planet|world)\b/i.test(sentences[0])) {
  throw new Error('grievance sentence does not name the planet being reviewed');
}

const outDir = (process.env.MAKEFUN_OUTPUT_DIR ?? '').trim() || '/output';
mkdirSync(outDir, { recursive: true });
const target = join(outDir, 'entry.txt');
writeFileSync(target, ENTRY, 'utf8');

// Verify the write round-trips byte for byte: what the grader reads
// must be exactly the entry above, with nothing appended or lost.
const written = readFileSync(target);
if (written.length !== entryBytes || !written.equals(Buffer.from(ENTRY, 'utf8'))) {
  throw new Error('entry.txt does not match ENTRY after writing');
}
console.log(`wrote entry.txt: ${entryChars} chars, ${entryBytes} bytes, sha256 ${createHash('sha256').update(ENTRY, 'utf8').digest('hex')}`);
