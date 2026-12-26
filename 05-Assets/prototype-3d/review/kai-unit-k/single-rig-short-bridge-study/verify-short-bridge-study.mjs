/** ST74 self-reproduction/guards; does not constitute independent review. */
import assert from "node:assert/strict";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  mkdtempSync,
  lstatSync,
  symlinkSync,
  linkSync,
  rmSync,
  realpathSync,
} from "node:fs";
import { dirname, resolve, join } from "node:path";
import { fileURLToPath } from "node:url";
import { run, outputGuard, sha } from "./run-short-bridge-study.mjs";
const here = dirname(fileURLToPath(import.meta.url)),
  [repoArg, outArg] = process.argv.slice(2);
assert(
  repoArg && outArg,
  "Usage: node verify-short-bridge-study.mjs REPO FRESH_EXTERNAL_OUTPUT",
);
const repo = realpathSync(resolve(repoArg)),
  out = outputGuard(repo, outArg);
const checks = [];
const rejected = (name, fn) => {
  assert.throws(fn);
  checks.push({ name, status: "SELF_CHECKED_REJECTED" });
};
rejected("filesystem root", () => outputGuard(repo, "/"));
rejected("repository root", () => outputGuard(repo, repo));
rejected("repository descendant", () =>
  outputGuard(repo, join(repo, "bad-output")),
);
rejected("repository ancestor", () => outputGuard(repo, dirname(repo)));
mkdirSync(out, { recursive: true });
const fixture = mkdtempSync(join(out, "guard-"));
try {
  const source = join(fixture, "source");
  writeFileSync(source, "fixture\n");
  const target = join(fixture, "target");
  mkdirSync(target);
  const ancestry = join(fixture, "linked-dir");
  symlinkSync(target, ancestry);
  rejected("symlink ancestry", () =>
    outputGuard(repo, join(ancestry, "child")),
  );
  const unsafe = join(target, "short-bridge-report.json");
  symlinkSync(source, unsafe);
  rejected("symlink output file", () => outputGuard(repo, target));
  rmSync(unsafe);
  linkSync(source, unsafe);
  rejected("hardlink output file", () => outputGuard(repo, target));
  rmSync(unsafe);
  mkdirSync(unsafe);
  rejected("directory output target", () => outputGuard(repo, target));
} finally {
  rmSync(fixture, { recursive: true });
}
const report = await run(repo, out),
  reproduction = {};
for (const name of ["short-bridge-report.json", "short-bridge-raw.csv.gz"]) {
  const expected = sha(readFileSync(join(here, name))),
    actual = sha(readFileSync(join(out, name)));
  assert.equal(actual, expected, "Retained output mismatch: " + name);
  reproduction[name] = { sha256: actual, byteIdentical: true };
}
const result = {
  status: "SELF_REPRODUCED_INDEPENDENT_REVIEW_NOT_VERIFIED",
  counts: report.counts,
  outputGuardChecks: checks,
  reproduction,
};
const p = join(out, "short-bridge-verification.json");
try {
  const s = lstatSync(p);
  assert(s.isFile() && !s.isSymbolicLink() && s.nlink === 1);
} catch (e) {
  if (e.code !== "ENOENT") throw e;
}
writeFileSync(p, JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify(result, null, 2));
