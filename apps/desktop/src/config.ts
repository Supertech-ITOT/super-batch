import { app } from "electron";
import path from "path";

export const PROTOCOL = "superbatch";
export const isDev = !app.isPackaged;

export const currentPort = parseInt(process.env.PORT ?? "3030", 10);
export const hostname = process.env.HOSTNAME ?? "localhost";

export const FRONTEND_URL = `http://${hostname}:${currentPort}`;

export const splashPath = app.isPackaged
  ? path.join(process.resourcesPath, "assets", "splash.html")
  : path.join(__dirname, "..", "assets", "splash.html");

export const iconPath = app.isPackaged
  ? path.join(process.resourcesPath, "assets", "icon.ico")
  : path.join(__dirname, "..", "assets", "icon.ico");