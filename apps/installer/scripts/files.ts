import fs from "node:fs";
import { log } from "./logger.js";

export function clean(directory: string): void {
  fs.rmSync(directory, { recursive: true, force: true });
  fs.mkdirSync(directory, { recursive: true });
  log.success("Cleaned distribution directory.");
}

export function copy(source: string, destination: string): void {
  if (!fs.existsSync(source)) {
    throw new Error(`Required path not found: ${source}`);
  }

  fs.cpSync(source, destination, { recursive: true, force: true });
}

export function ensureExists(target: string): void {
  if (!fs.existsSync(target)) {
    throw new Error(`Required path not found: ${target}`);
  }
}
