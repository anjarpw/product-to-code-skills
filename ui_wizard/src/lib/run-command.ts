import "server-only";
import { exec } from "node:child_process";

/**
 * Runs `text` as a cmd.exe command and resolves with its output.
 * Failures resolve too, so the caller can show the error text.
 *
 * WARNING: `text` is executed as is, with this server's permissions.
 * Never pass it input from anyone you would not give a terminal to.
 */
export function runCommand(text: string): Promise<string> {
  const command = text.trim();
  if (!command) return Promise.resolve("");

  return new Promise((resolve) => {
    exec(
      command,
      { shell: "cmd.exe", timeout: 30_000, maxBuffer: 1024 * 1024, windowsHide: true },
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
