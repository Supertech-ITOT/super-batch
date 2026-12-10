
import { readFileSync, writeFileSync } from "node:fs";
import { config } from "./config.js";
import { ensureExists } from "./files.js";
import { log } from "./logger.js";
import { run } from "./runner.js";

export function buildInstaller(): void {
  log.build("Windows installer");

  ensureExists(config.SETUP);
  ensureExists(config.VERSION_FILE);

  if (process.platform !== "win32") {
    throw new Error("Inno Setup compilation requires a Windows runner.");
  }

  // Locate Inno Setup compiler
  const compilerCandidates = [
    process.env.ISCC_PATH,
    "C:\\Program Files (x86)\\Inno Setup 6\\ISCC.exe",
    "C:\\Program Files\\Inno Setup 6\\ISCC.exe",
  ].filter((value): value is string => Boolean(value));

  const compiler = compilerCandidates.find((candidate) => {
    try {
      ensureExists(candidate);
      return true;
    } catch {
      return false;
    }
  });

  if (!compiler) {
    throw new Error(
      "ISCC.exe was not found. Install Inno Setup 6 or configure ISCC_PATH."
    );
  }

  // Read current version
  const previousVersion = readFileSync(config.VERSION_FILE, "utf8").trim();

  if (!/^\d+\.\d+\.\d+$/.test(previousVersion)) {
    throw new Error(`Invalid version format: ${previousVersion}`);
  }

  const [major, minor, patch] = previousVersion.split(".");

  const nextVersion = `${major}.${minor}.${Number(patch) + 1}`;

  log.info(`Previous version: ${previousVersion}`);
  log.info(`Next version: ${nextVersion}`);

  // Compile installer with incremented version
  run(
    compiler,
    [`/DAppVersion=${nextVersion}`, config.SETUP],
    config.INSTALLER
  );

  // Save version only after successful compilation
  writeFileSync(config.VERSION_FILE, nextVersion, "utf8");

  log.success(`Windows installer generated: v${nextVersion}`);
}
