// Connects Claude to the Blink app running on this computer.
//
// Blink (the desktop photo app by Imagen) runs the MCP server itself, on a local socket that only this user's
// account can open. This file finds that socket and passes MCP messages between Claude's stdio and Blink.
// It has no dependencies, sends nothing over the network, and never starts Blink: the user opens Blink
// and turns on Connect to Claude in its profile menu.

import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";

// Blink's settings folder has had both names, so both are tried. BLINK_SOCKET points at another Blink, such as a dev build.
const APP_FOLDERS = ["imagen-hobby", "Blink by Imagen"];

function appDataFolder() {
  if (process.platform === "darwin") return path.join(os.homedir(), "Library", "Application Support");
  if (process.platform === "win32") return process.env.APPDATA ?? path.join(os.homedir(), "AppData", "Roaming");
  return null;
}

// Mirrors Blink's controlSocketPath: a named pipe on Windows, a socket file in the settings folder elsewhere.
function socketFor(userDataPath) {
  if (process.platform === "win32") {
    const id = createHash("sha256").update(userDataPath.toLowerCase()).digest("hex").slice(0, 16);
    return `\\\\.\\pipe\\imagen-hobby-claude-${id}`;
  }
  return path.join(userDataPath, "claude.sock");
}

function candidateSockets() {
  const explicit = process.env.BLINK_SOCKET;
  if (explicit) return [explicit];
  const appData = appDataFolder();
  if (!appData) return [];
  return APP_FOLDERS.map((folder) => path.join(appData, folder))
    .filter((folder) => process.platform === "win32" || existsSync(folder))
    .map(socketFor);
}

function connect(socketPath) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection(socketPath);
    socket.once("connect", () => resolve(socket));
    socket.once("error", reject);
  });
}

async function firstReachable(paths) {
  for (const socketPath of paths) {
    const socket = await connect(socketPath).catch(() => null);
    if (socket) return socket;
  }
  return null;
}

async function main() {
  if (!process.env.BLINK_SOCKET && process.platform !== "darwin" && process.platform !== "win32") {
    process.stderr.write("Blink runs on macOS and Windows only.\n");
    process.exit(1);
  }
  const socket = await firstReachable(candidateSockets());
  if (!socket) {
    process.stderr.write(
      "Blink isn't reachable. Install Blink from https://hiblink.com, open it, sign in, and turn on Connect to Claude in the profile menu.\n"
    );
    process.exit(1);
  }
  // Ends by closing the streams, never with process.exit(), which could drop Blink's last answer.
  process.stdin.pipe(socket);
  socket.pipe(process.stdout);
  socket.once("error", () => (process.exitCode = 1));
  socket.once("close", () => process.stdin.destroy());
}

void main();
