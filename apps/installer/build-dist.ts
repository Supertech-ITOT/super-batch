import { clean } from "./scripts/files.js";
import { log } from "./scripts/logger.js";
import { config } from "./scripts/config.js";
import { buildServices } from "./scripts/services.js";
import { buildFrontend } from "./scripts/frontend.js";
import { buildDesktop } from "./scripts/desktop.js";
import { buildInstaller } from "./scripts/installer.js";


async function main(): Promise<void> {
  const start = Date.now();

  try {
    console.log("\n=== SUPERBATCH BUILD ===");
    clean(config.DIST);

    buildServices();
    buildFrontend();
    buildDesktop();
    buildInstaller();

    log.done(`Build completed in ${((Date.now() - start) / 1000).toFixed(1)}s`);
    log.info(`Output: ${config.DIST}`);
  } catch (error) {
    log.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
