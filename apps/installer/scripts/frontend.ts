import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { copy, ensureExists } from "./files.js";
import { log } from "./logger.js";
import { run } from "./runner.js";

export function buildFrontend(): void {
  log.build("Frontend");
  run("npm", ["run", "build"], config.FRONTEND);

  const output = path.join(config.DIST, "frontend");
  const standalone = path.join(config.FRONTEND, ".next", "standalone");
  const staticFiles = path.join(config.FRONTEND, ".next", "static");

  ensureExists(standalone);
  ensureExists(staticFiles);

  copy(standalone, output);
  copy(staticFiles, path.join(output, ".next", "static"));

  const publicDir = path.join(config.FRONTEND, "public");
  if (fs.existsSync(publicDir)) {
    copy(publicDir, path.join(output, "public"));
  }

  log.success("Frontend packaged.");
}
