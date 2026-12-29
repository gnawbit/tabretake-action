import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { storyArgs } from "../retake.mjs";

function fixture(t) {
  const root = mkdtempSync(join(tmpdir(), "retake-test-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const workspace = join(root, "checked out");
  mkdirSync(workspace);
  const story = "walk $(echo).json";
  const valid = JSON.stringify({ url: "http://127.0.0.1:4173", steps: [{ action: "wait", ms: 500 }] });
  writeFileSync(join(workspace, story), valid);
  writeFileSync(join(root, "outside.json"), valid);
  const output = join(root, "outputs");
  function invoke(script) {
    const file = join(root, "stand-in.mjs");
    writeFileSync(file, script);
    return spawnSync(process.execPath, [resolve("retake.mjs"), file], {
      cwd: workspace, encoding: "utf8",
      env: { ...process.env, GITHUB_WORKSPACE: workspace, STORY_PATH: story, INCLUDE_README: "true",
        INCLUDE_VERTICAL: "false", RUNNER_TEMP: root, GITHUB_OUTPUT: output },
    });
  }
  return { root, workspace, story, output, invoke };
}

test("workspace paths stay literal and flags are strict", t => {
  const { workspace, story } = fixture(t);
  assert.deepEqual(storyArgs(workspace, story, "true", "false").slice(3), ["--json", "--readme"]);
  assert.deepEqual(storyArgs(workspace, story, "false", "true").slice(3), ["--json", "--vertical"]);
  assert.ok(storyArgs(workspace, story, "true", "true")[2].endsWith(story));
  for (const bad of ["", ".", "private-missing.json", "../outside.json", join(workspace, story)]) {
    assert.throws(() => storyArgs(workspace, bad, "true", "true"), {
      message: "Expected a readable story file inside the workspace.",
    });
  }
  assert.throws(() => storyArgs(workspace, story, "true", "--login"), /expects true or false/);
});

test("symlinks cannot escape the workspace", t => {
  const { root, workspace } = fixture(t);
  symlinkSync(root, join(workspace, "linked"), process.platform === "win32" ? "junction" : "dir");
  assert.throws(() => storyArgs(workspace, "linked/outside.json", "true", "false"), /inside the workspace/);
});

test("refuse broken JSON and timelines before starting the CLI", t => {
  const { workspace, story } = fixture(t);
  for (const bad of ["{", "null", '{"steps":[]}', '{"steps":[{}],"marks":[]}', '{"events":[{}]}']) {
    writeFileSync(join(workspace, story), bad);
    assert.throws(() => storyArgs(workspace, story, "true", "true"), /JSON browser story/);
  }
});

test("CLI diagnostics stay out of the workflow log and failures set no outputs", t => {
  const { invoke, output } = fixture(t);
  const result = invoke('console.error(JSON.stringify({error:{code:"STEP_TIMEOUT",message:"private data"}}));process.exit(1)');
  assert.equal(result.status, 1);
  assert.match(result.stderr, /STEP_TIMEOUT/);
  assert.doesNotMatch(result.stderr + result.stdout, /private data|stand-in|checked out/);
  assert.equal(existsSync(output), false);
  assert.equal(invoke("").status, 1);
  assert.equal(existsSync(output), false);
});

test("publish both output paths only after a successful export", t => {
  const { invoke, output } = fixture(t);
  const result = invoke(`
    import { mkdirSync, writeFileSync } from "node:fs";
    import { join } from "node:path";
    const out = process.argv.at(-1);
    mkdirSync(out);
    writeFileSync(join(out, "demo.gif"), "GIF89a");
  `);
  assert.equal(result.status, 0);
  const [dir, gif] = readFileSync(output, "utf8").trim().split("\n");
  assert.ok(dir.startsWith("directory="));
  assert.equal(gif, "gif=" + join(dir.slice("directory=".length), "demo.gif"));
});
