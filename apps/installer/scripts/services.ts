import fs from "node:fs";
import path from "node:path";
import { config } from "./config.js";
import { copy, ensureExists } from "./files.js";
import { log } from "./logger.js";
import { run } from "./runner.js";

export function buildServices(): void {
  const wrapper = process.platform === "win32" ? "mvnw.cmd" : "./mvnw";

  for (const service of config.SERVICES) {
    log.build(service);

    const serviceDir = path.join(config.ROOT, service);
    const targetDir = path.join(serviceDir, "target");
    const outputDir = path.join(config.DIST, service);

    run(wrapper, ["clean", "package", "-DskipTests"], serviceDir);
    ensureExists(targetDir);

    const jars = fs.readdirSync(targetDir)
      .filter((file) => file.toLowerCase().endsWith(".jar")
        && !file.toLowerCase().endsWith(".original.jar"))
      .sort();

    if (jars.length !== 1) {
      throw new Error(
        `${service}: expected exactly one packaged JAR, found ${jars.length}.`
      );
    }

    fs.mkdirSync(outputDir, { recursive: true });
    copy(
      path.join(targetDir, jars[0]),
      path.join(outputDir, `superbatch-${service}.jar`)
    );

    copy(
      path.join(serviceDir, "src", "main", "resources", "application.properties"),
      path.join(outputDir, "application.properties")
    );

    log.success(`${service} packaged.`);
  }
}
