import "server-only";
import { exec, spawnSync } from "node:child_process";
import { statSync } from "node:fs";
import path from "node:path";

// Relative to ui_wizard, where npm starts the server.
const DEFAULT_CWD = "../vibe_coding";



export type ProcessResult = {
  stdout: string;
  stderr: string;
  status: number | null; // null if the process was killed by a signal
};


export function runCommand(
  command: string,
  args: string[],
  cwd?: string
): ProcessResult {
  cwd = path.resolve(/*turbopackIgnore: true*/ cwd || DEFAULT_CWD);

  const proc = spawnSync(command, args, {
    cwd,
    encoding: 'utf-8',
    stdio: ['ignore', 'pipe', 'pipe'], // Closes stdin immediately and keeps stdout/stderr separate
  });
  console.log(proc)
  if (proc.error) {
    console.log(proc)
    throw proc.error;
  }

  return {
    stdout: proc.stdout ?? '',
    stderr: proc.stderr ?? '',
    status: proc.status,
  };
}