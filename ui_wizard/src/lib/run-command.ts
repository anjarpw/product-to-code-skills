import "server-only";
import { exec } from "node:child_process";
import { statSync } from "node:fs";
import path from "node:path";

// Relative to ui_wizard, where npm starts the server.
const DEFAULT_CWD = "../vibe_coding";

/**
 * Runs `text` as a cmd.exe command and resolves with its output.
 * Failures resolve too, so the caller can show the error text.
 * `cwd` is the folder to run in; it defaults to ../vibe_coding.
 *
 * WARNING: `text` is executed as is, with this server's permissions.
 * Never pass it input from anyone you would not give a terminal to.
 */
export function runCommand(text: string, cwd?: string): Promise<string> {
  const directory = path.resolve(/*turbopackIgnore: true*/ cwd || DEFAULT_CWD);
  const command = text.trim();
  if (!command) return Promise.resolve("");

  // Without this check, a bad folder is reported as if cmd.exe were missing.
  if (!statSync(/*turbopackIgnore: true*/ directory, { throwIfNoEntry: false })?.isDirectory()) {
    return Promise.resolve(`Directory not found: ${directory}`);
  }

  return new Promise((resolve) => {
    exec(
      command,
      { cwd: directory, shell: "cmd.exe", timeout: 30_000, maxBuffer: 1024 * 1024, windowsHide: true },
      (error, stdout, stderr) => {
        const output = [stdout, stderr].filter(Boolean).join("\n");
        if (!error) return resolve(output);

        const reason = error.killed
          ? "Command was stopped (time or output limit reached)."
          : `Command failed (exit code ${error.code}).`;
        resolve([output, reason].filter(Boolean).join("\n"));
      },
    );
  });
}
