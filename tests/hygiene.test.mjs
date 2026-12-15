import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";

const ROOT = path.resolve(import.meta.dirname, "..");
const BANNED_DOMAINS = [
  "kopek" + "tides",
  "altdata" + "feeds",
  "shinns" + "list",
  "shinn" + "gov",
  "livepolitical" + "data",
  "shinn" + "company",
  "l5o." + "io",
  "rentcap" + "atlas",
];
const HOME_RE = /\x2fUsers\x2f/;
const TS_RE = /\b100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d+\.\d+\b/;

function walk(dir, out = []) {
  for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
    if (ent.name === ".git" || ent.name === "node_modules") continue;
    const p = path.join(dir, ent.name);
    if (ent.isDirectory()) walk(p, out);
    else if (ent.isFile()) out.push(p);
  }
  return out;
}

test("hygiene: zero personal paths, Tailscale IPs, private domains, open-source claims, or em/en dashes", () => {
  for (const file of walk(ROOT)) {
    const txt = fs.readFileSync(file, "utf8");
    assert.equal(txt.includes("\u2014"), false, `em-dash in ${file}`);
    assert.equal(txt.includes("\u2013"), false, `en-dash in ${file}`);
    assert.equal(HOME_RE.test(txt), false, `home path in ${file}`);
    assert.equal(TS_RE.test(txt), false, `tailscale IP in ${file}`);
    assert.equal(new RegExp("\\b" + "MI" + "T\\b").test(txt), false, `unexpected permissive license term in ${file}`);
    const low = txt.toLowerCase();
    for (const dom of BANNED_DOMAINS) {
      assert.equal(low.includes(dom), false, `private domain ${dom} in ${file}`);
    }
  }
});
