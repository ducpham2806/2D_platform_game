/** Same-author reproduction/guard checks, never an independent review. */
import assert from "node:assert/strict";
import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  copyFileSync,
  symlinkSync,
  linkSync,
  existsSync,
  readdirSync,
  realpathSync,
} from "node:fs";
import { join, resolve, dirname } from "node:path";
import { pathToFileURL, fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";
const [repoArg, outArg] = process.argv.slice(2);
assert(repoArg && outArg, "REPO FRESH_EXTERNAL_OUTPUT required");
const repo = realpathSync(resolve(repoArg)),
  out = resolve(outArg);
const rel = "05-Assets/prototype-3d/review/kai-unit-k/single-rig-aim-cue-study";
const source = join(repo, rel);
const { run, sha, outputGuard } = await import(
  pathToFileURL(join(source, "run-single-rig-aim-cue.mjs"))
);
outputGuard(repo, out);
assert(
  !existsSync(out),
  "Fresh output required for reproducibility/guard fixtures",
);
mkdirSync(out, { recursive: true });
const checks = [];
const names = [
  "aim-cue-audit.json",
  "aim-cue-trace.csv.gz",
  "aim-cue-ledger.csv",
];
for (const bad of ["/", repo, join(repo, "qa-unsafe"), dirname(repo)])
  assert.throws(() => outputGuard(repo, bad));
checks.push("repository/root/ancestor outputs rejected");
mkdirSync(join(out, "safe"));
symlinkSync(join(out, "safe"), join(out, "link-dir"));
assert.throws(() => outputGuard(repo, join(out, "link-dir", "nested")));
mkdirSync(join(out, "bad-target"));
writeFileSync(join(out, "sentinel"), "unchanged\n");
symlinkSync(join(out, "sentinel"), join(out, "bad-target", names[0]));
assert.throws(() => outputGuard(repo, join(out, "bad-target")));
mkdirSync(join(out, "hard-target"));
linkSync(join(out, "sentinel"), join(out, "hard-target", names[0]));
assert.throws(() => outputGuard(repo, join(out, "hard-target")));
checks.push(
  "symlink ancestry/target and hardlink target rejected without write",
);
for (const file of [
  "single-rig-aim-cue-scenarios.json",
  "single-rig-aim-reference.mjs",
]) {
  const dir = join(out, file.endsWith(".json") ? "bad-recipe" : "bad-observer");
  mkdirSync(dir);
  for (const n of [
    "single-rig-aim-cue-scenarios.json",
    "single-rig-aim-reference.mjs",
    "run-single-rig-aim-cue.mjs",
  ])
    copyFileSync(join(source, n), join(dir, n));
  writeFileSync(join(dir, file), readFileSync(join(dir, file), "utf8") + "\n");
  const destination = join(dir, "no-output");
  let rejected = false;
  try {
    execFileSync(
      process.execPath,
      [join(dir, "run-single-rig-aim-cue.mjs"), repo, destination],
      { stdio: "pipe" },
    );
  } catch (e) {
    assert.equal(e.status, 1);
    assert.match(
      e.stderr.toString(),
      file.endsWith(".json") ? /Changed local recipe/ : /Changed observer/,
    );
    rejected = true;
  }
  assert(rejected && !existsSync(destination));
}
assert.equal(readFileSync(join(out, "sentinel"), "utf8"), "unchanged\n");
checks.push("changed recipe/observer rejected before import or output");
const first = await run(repo, join(out, "run-1"));
const second = await run(repo, join(out, "run-2"));
const outputs = {};
for (const name of names) {
  const a = readFileSync(join(out, "run-1", name)),
    b = readFileSync(join(out, "run-2", name));
  assert(a.equals(b), name);
  const retained = join(source, name);
  if (existsSync(retained))
    assert(a.equals(readFileSync(retained)), "Retained " + name);
  outputs[name] = {
    sha256: sha(a),
    bytes: a.length,
    byteIdentical: true,
    retainedCompared: existsSync(retained),
  };
}
checks.push("two executions match all three outputs byte for byte");
assert.deepEqual(first.stats, second.stats);
const qa = dirname(fileURLToPath(import.meta.url));
const protection = JSON.parse(readFileSync(join(qa, "protected-files.json")));
for (const f of protection.files)
  assert.equal(sha(readFileSync(join(repo, f.path))), f.sha256, f.path);
const protectedRoots = Object.keys(protection.protectedGitObjectIds);
const changed = execFileSync(
  "git",
  ["diff", "--name-only", protection.baseCommit, "--", ...protectedRoots],
  { cwd: repo, encoding: "utf8" },
);
assert.equal(changed, "");
checks.push(
  `${protection.files.length} frozen files and ${protectedRoots.length} Git roots unchanged`,
);
const result = {
  status: "SELF_VERIFIED",
  independentReview: "NOT_VERIFIED_AGENT_CREDIT",
  baseCommit: protection.baseCommit,
  scriptSha256: sha(readFileSync(fileURLToPath(import.meta.url))),
  checks,
  groupCount: checks.length,
  coreGroupsPerRun: first.groupCount,
  counts: first.counts,
  stats: first.stats,
  outputs,
  protectedFiles: protection.files.length,
  protectedRoots,
  extraDirectoryEntries: readdirSync(out).length,
  limits:
    "Same-author checks only; no independent OWR acceptance or art/runtime/G1 acceptance.",
};
writeFileSync(
  join(out, "verification.json"),
  JSON.stringify(result, null, 2) + "\n",
);
console.log(
  JSON.stringify({
    status: result.status,
    groups: checks.length,
    coreGroupsPerRun: first.groupCount,
    outputs: Object.keys(outputs),
    protectedFiles: result.protectedFiles,
  }),
);
