import path from "node:path";
import { config } from "./config.js";
import { copy } from "./files.js";
import { log } from "./logger.js";
import { run } from "./runner.js";

export function buildDesktop(): void {
  log.build("Desktop");
  run("npm", ["run", "dist"], config.DESKTOP);

  copy(
    path.join(config.DESKTOP, "release", "win-unpacked"),
    path.join(config.DIST, "desktop")
  );

  log.success("Desktop packaged.");
}
