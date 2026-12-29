import { spawnSync } from "node:child_process";
import { appendFileSync, mkdtempSync, readFileSync, realpathSync, statSync } from "node:fs";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

export function storyArgs(workspace, story, readme, vertical) {
  let full;
  try {
    if (!story || isAbsolute(story)) throw Error();
    const root = realpathSync(workspace);
    full = realpathSync(resolve(root, story));
    const rel = relative(root, full);
    if (isAbsolute(rel) || rel === ".." || rel.startsWith(".." + sep) || !statSync(full).isFile()) {
      throw Error();
    }
  } catch {
    throw Error("Expected a readable story file inside the workspace.");
  }

  // The CLI also accepts rendering timelines. This action only replays browser stories.
  try {
    const config = JSON.parse(readFileSync(full, "utf8").replace(/^\uFEFF/, ""));
    if (!Array.isArray(config.steps) || !config.steps.length || "marks" in config || "events" in config) {
      throw Error();
    }
  } catch {
    throw Error("Expected a JSON browser story with a nonempty steps array.");
  }
  const args = ["run", "--config", full, "--json"];
  for (const [value, flag] of [[readme, "--readme"], [vertical, "--vertical"]]) {
    if (value === "true") args.push(flag);
    else if (value !== "false") throw Error(flag + " expects true or false.");
  }
  return args;
}

function run(cli) {
  const { GITHUB_WORKSPACE, STORY_PATH, INCLUDE_README, INCLUDE_VERTICAL, RUNNER_TEMP, GITHUB_OUTPUT } = process.env;
  const args = storyArgs(GITHUB_WORKSPACE, STORY_PATH, INCLUDE_README, INCLUDE_VERTICAL);
  const out = join(mkdtempSync(join(RUNNER_TEMP, "tabretake-")), "output");
  // Browser errors can include private page content. Never print the CLI streams.
  const child = spawnSync(process.execPath, [cli, ...args, "--out", out], {
    cwd: GITHUB_WORKSPACE, encoding: "utf8", stdio: "pipe",
  });
  if (child.status !== 0) {
    const code = [child.stdout, child.stderr].map(text => {
      try { return JSON.parse(text).error?.code; } catch { return null; }
    }).find(value => typeof value === "string" && /^[A-Z_]{2,64}$/.test(value));
    throw Error("TabRetake failed" + (code ? " (" + code + ")" : "") +
      ". Check the app and reset demo data before retrying.");
  }
  const gif = join(out, "demo.gif");
  const file = statSync(gif, { throwIfNoEntry: false });
  if (!file?.isFile() || !file.size) throw Error("Missing or empty demo.gif.");
  appendFileSync(GITHUB_OUTPUT, `directory=${out}\ngif=${gif}\n`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    run(process.argv[2]);
  } catch (error) {
    console.error(error.code ? "Cannot access the runner files." : error.message);
    process.exitCode = 1;
  }
}
