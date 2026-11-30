"use server";

import { isLocallyHosted } from "@/lib/only-local";
import { runCommand } from "@/lib/run-command";


export async function sendCommandPrompt(cmd: string, args: string[]): Promise<string> {
  // This runs real commands, so only accept requests addressed to this machine.
  if (!(await isLocallyHosted())) {
    return "Commands can only be run from this machine.";
  }

  const res = runCommand(cmd, args);
  return res.stdout
}
