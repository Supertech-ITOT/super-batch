
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { log } from "./logger.js";

export function run(command: string, args: string[], cwd: string): void {
  log.info(`Running: ${command} ${args.join(" ")}`);

  const isWindows = process.platform === "win32";
  let executable = command;
  let finalArgs = args;

  // npm and npx: execute their CLI directly using Node.js.
  if (isWindows && ["npm", "npx"].includes(command.toLowerCase())) {
    const npmCli = path.join(
      path.dirname(process.execPath),
      "node_modules",
      "npm",
      "bin",
      command.toLowerCase() === "npm" ? "npm-cli.js" : "npx-cli.js"
    );

    if (!existsSync(npmCli)) {
      throw new Error(`npm CLI not found: ${npmCli}`);
    }

    executable = process.execPath;
    finalArgs = [npmCli, ...args];
  }

  // Resolve Maven wrapper.
  if (isWindows && /^mvnw\.cmd$/i.test(command)) {
    executable = path.resolve(cwd, command);

    if (!existsSync(executable)) {
      throw new Error(`Maven wrapper not found: ${executable}`);
    }
  }

  const isBatch = isWindows && /\.(cmd|bat)$/i.test(executable);

  const result = isBatch
    ? spawnSync(
      process.env.ComSpec || "cmd.exe",
      ["/d", "/c", executable, ...finalArgs],
      {
        cwd,
        stdio: "inherit",
        env: process.env,
        shell: false,
      }
    )
    : spawnSync(executable, finalArgs, {
      cwd,
      stdio: "inherit",
      env: process.env,
      shell: false,
    });

  if (result.error) throw result.error;

  if (result.status !== 0) {
    throw new Error(
      `${command} failed with exit code ${result.status ?? "unknown"}`
    );
  }
}
