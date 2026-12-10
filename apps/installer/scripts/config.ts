import path from "node:path";

const INSTALLER = path.resolve(process.cwd(), "installer");
const ROOT = path.resolve(INSTALLER, "..");

export const config = {
  ROOT,
  INSTALLER,
  DIST: path.join(INSTALLER, "dist"),
  SERVICES: ["backend", "gateway", "acquisition"],
  FRONTEND: path.join(ROOT, "frontend"),
  DESKTOP: path.join(ROOT, "desktop"),
  SETUP: path.join(INSTALLER, "setup.iss"),
  VERSION_FILE: path.join(INSTALLER, "version.txt"),
};