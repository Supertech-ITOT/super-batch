
import { config } from "./config.js";
import { ensureExists } from "./files.js";
import { log } from "./logger.js";
import { run } from "./runner.js";

export function buildInstaller(): void {
  log.build("Windows installer");
  ensureExists(config.SETUP);

  if (process.platform !== "win32") {
    throw new Error("Inno Setup compilation requires a Windows runner.");
  }

  const compiler = process.env.ISCC_PATH ?? "C:\\Program Files (x86)\\Inno Setup 6\\ISCC.exe";

  ensureExists(compiler);

  run(compiler, [config.SETUP], config.INSTALLER);

  log.success("Windows installer generated.");
}
