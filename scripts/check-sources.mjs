// Re-reads every quoted source and reports quotes that are no longer there.
// "unreachable" is not "gone": some sites refuse scripts, so check those by hand.
import { readdirSync, readFileSync } from "node:fs";

const DIR = "content/austin";
const ENTITIES = { amp: "&", quot: '"', apos: "'", nbsp: " ", rsquo: "'", lsquo: "'", ldquo: '"', rdquo: '"' };
const plain = (text) =>
  text
    .replace(/<(script|style)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#(x?)([0-9a-f]+);/gi, (_, hex, n) => String.fromCodePoint(parseInt(n, hex ? 16 : 10)))
    .replace(/&(\w+);/g, (all, name) => ENTITIES[name] ?? all)
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/\s+/g, " ")
    .toLowerCase();

async function check({ slug, phone }) {
  try {
    const res = await fetch(phone.sourceUrl, {
      headers: { "user-agent": "Mozilla/5.0 (compatible; guide-factcheck)" },
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) return { slug, result: `unreachable (${res.status})` };
    return { slug, result: plain(await res.text()).includes(plain(phone.quote)) ? "ok" : "GONE" };
  } catch (error) {
    return { slug, result: `unreachable (${error.name})` };
  }
}

const quoted = readdirSync(DIR)
  .map((file) => JSON.parse(readFileSync(`${DIR}/${file}`, "utf8")))
  .filter((place) => place.phone.quote);
const results = await Promise.all(quoted.map(check));
console.table(results);
if (results.some((r) => r.result === "GONE")) process.exitCode = 1;
