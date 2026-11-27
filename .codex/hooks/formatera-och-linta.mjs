import { spawnSync } from "node:child_process";
import { readFileSync, realpathSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = realpathSync(fileURLToPath(new URL("../../", import.meta.url)));

let input;
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0);
}
const patch = input?.tool_input?.command;
if (
  input?.tool_name !== "apply_patch" ||
  typeof input.cwd !== "string" ||
  typeof patch !== "string" ||
  !patch.startsWith("*** Begin Patch")
) {
  process.exit(0);
}

function repoFile(cwd, filename) {
  const absolute = path.resolve(cwd, filename);
  const relative = path.relative(repo, absolute);
  if (
    !relative ||
    path.isAbsolute(relative) ||
    relative
      .split(path.sep)
      .some((part) =>
        ["..", ".git", "node_modules", "generated", ".next"].includes(
          part.toLowerCase(),
        ),
      )
  ) {
    return null;
  }

  try {
    if (
      !statSync(absolute).isFile() ||
      path.relative(absolute, realpathSync(absolute))
    ) {
      return null;
    }
    return relative;
  } catch {
    return null;
  }
}

const files = new Set();
for (const match of patch.matchAll(
  /^\*\*\* (?:Add File|Update File|Move to): (.+)$/gm,
)) {
  const relative = repoFile(input.cwd, match[1]);
  if (relative) files.add(relative);
}

const require = createRequire(path.join(repo, "package.json"));
function cli(packageName, ...segments) {
  try {
    return path.join(
      path.dirname(require.resolve(packageName + "/package.json")),
      ...segments,
    );
  } catch {
    return null;
  }
}

const prettier = cli("prettier", "bin", "prettier.cjs");
const eslint = cli("eslint", "bin", "eslint.js");

const errors = [];
for (const file of files) {
  if (prettier) {
    spawnSync(
      process.execPath,
      [
        prettier,
        "--write",
        "--ignore-unknown",
        "--log-level",
        "warn",
        "--",
        file,
      ],
      { cwd: repo, stdio: "ignore" },
    );
  }
  if (eslint && /\.(ts|tsx|mts|mjs)$/.test(file)) {
    const result = spawnSync(
      process.execPath,
      [eslint, "--quiet", "--no-warn-ignored", "--", file],
      { cwd: repo, encoding: "utf8" },
    );
    const output = ((result.stdout ?? "") + (result.stderr ?? "")).trim();
    if (result.status === 1 && output)
      errors.push("ESLint hittade fel i " + file + ":\n" + output);
  }
}

if (errors.length) {
  console.error(errors.join("\n\n"));
  process.exitCode = 2;
}
