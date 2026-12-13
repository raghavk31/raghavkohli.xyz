// Runs before every build (package.json "prebuild"), locally and in CI.
// The Perspectives exhibit (src/assets/projects/perspectives/exhibit/) is built outside this repository by a release
// procedure that removes hosts' names from framework pages, takes out photographs that are held back and checks every file.
// That procedure ends by writing scripts/perspectives-release.json: the sha256 of every cleared file.
// This check refuses to build if the folder and the manifest differ: a changed file, an extra file or a missing one.
// So a copy of the exhibit that skipped a release step cannot be published by accident.
const fs = require("fs"), path = require("path"), crypto = require("crypto");
const root = path.join(__dirname, "..", "src", "assets", "projects", "perspectives", "exhibit");
const manPath = path.join(__dirname, "perspectives-release.json");
const fail = (m) => { console.error("\n[perspectives-release] BUILD STOPPED: " + m + "\nRun the release procedure (108_release.py in the Perspectives archive); do not edit the manifest by hand.\n"); process.exit(1); };
if (!fs.existsSync(root)) process.exit(0);            // no exhibit in this checkout: nothing to guard
if (!fs.existsSync(manPath)) fail("the exhibit folder exists but scripts/perspectives-release.json does not.");
const man = JSON.parse(fs.readFileSync(manPath, "utf8")).files;
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const sha = (f) => { let b = fs.readFileSync(f); if (/\.(js|css)$/.test(f)) b = Buffer.from(b.toString("latin1").replace(/\r\n/g, "\n"), "latin1"); return crypto.createHash("sha256").update(b).digest("hex"); };
const seen = new Set(), changed = [], extra = [];
for (const f of walk(root)) { const r = path.relative(root, f).split(path.sep).join("/"); seen.add(r); if (!(r in man)) extra.push(r); else if (man[r] !== sha(f)) changed.push(r); }
const missing = Object.keys(man).filter((r) => !seen.has(r));
if (changed.length || extra.length || missing.length) fail(`${changed.length} changed, ${extra.length} not in the manifest, ${missing.length} missing. First: ${[...changed, ...extra, ...missing].slice(0, 5).join(", ")}`);
console.log(`[perspectives-release] ${seen.size} exhibit files match the release manifest.`);
