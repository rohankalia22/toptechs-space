// Lint a draft HTML body through the Writing Automation Vale gate before it is
// ever written to the database.
//
//   node scripts/lint-draft.mjs path/to/draft.html
import { readFileSync, writeFileSync, mkdirSync } from "fs";
import { execFileSync } from "child_process";
import path from "path";

import { existsSync } from "fs";
const VALE_DIR = [process.env.VALE_DIR || "./vale"]
  .find((d) => existsSync(path.join(d, ".vale.ini"))) ?? (() => { throw new Error("Vale config (.vale.ini) not found"); })();
const NAMED = { lt:"<", gt:">", quot:'"', apos:"'", nbsp:" ", mdash:"\u2014", ndash:"\u2013", hellip:"\u2026",
  rsquo:"\u2019", lsquo:"\u2018", ldquo:"\u201c", rdquo:"\u201d", rarr:"\u2192", times:"\u00d7", deg:"\u00b0",
  trade:"\u2122", reg:"\u00ae", copy:"\u00a9", middot:"\u00b7", bull:"\u2022", amp:"&", sup3:"\u00b3", sup2:"\u00b2" };

function toProse(html) {
  let s = html
    .replace(/<table[\s\S]*?<\/table>/gi, "\n")
    .replace(/<figure[\s\S]*?<\/figure>/gi, "\n")
    .replace(/<a\b[^>]*>([\s\S]*?)<\/a>/gi, "$1")
    .replace(/<h([23])[^>]*>([\s\S]*?)<\/h\1>/gi, (_m,_n,t) => `\n\n## ${t}\n`)
    .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "\n- $1")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "");
  return s.replace(/&#x([0-9a-f]+);/gi,(_m,h)=>String.fromCodePoint(parseInt(h,16)))
    .replace(/&#(\d+);/g,(_m,d)=>String.fromCodePoint(parseInt(d,10)))
    .replace(/&([a-z0-9]+);/gi,(m,n)=>NAMED[n.toLowerCase()] ?? m)
    .replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim();
}

const file = process.argv[2];
const name = path.basename(file).replace(/\.html?$/, "");
mkdirSync(path.join(VALE_DIR, "_lint"), { recursive: true });
writeFileSync(path.join(VALE_DIR, "_lint", `${name}.md`), toProse(readFileSync(file, "utf8")), "utf8");

let out = "";
try {
  out = execFileSync("vale", ["--no-exit", "--output=JSON", `_lint/${name}.md`],
    { cwd: VALE_DIR, encoding: "utf8", maxBuffer: 32*1024*1024 });
} catch (e) { out = e.stdout || "{}"; }
const alerts = Object.values(JSON.parse(out || "{}")).flat();
const errors = alerts.filter(a => a.Severity === "error");
console.log(`${name}: ${errors.length} errors, ${alerts.length - errors.length} warnings`);
for (const a of errors) console.log(`  L${a.Line} [${a.Check.replace(/^ai-tells\./,"")}] ${a.Message.slice(0,120)}`);
