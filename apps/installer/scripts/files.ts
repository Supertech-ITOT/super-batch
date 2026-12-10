import fs from "node:fs";
import { log } from "./logger.js";
import path from "node:path";

export function clean(directory: string): void {
  fs.mkdirSync(directory, { recursive: true });

  for (const entry of fs.readdirSync(directory)) {
    fs.rmSync(path.join(directory, entry), {
      recursive: true,
      force: true,
      maxRetries: 10,
      retryDelay: 300,
    });
  }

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
