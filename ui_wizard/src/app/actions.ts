"use server";

import { headers } from "next/headers";
import { runCommand } from "@/lib/run-command";

export async function sendMessage(message: string): Promise<string> {
  // This runs real commands, so only accept requests addressed to this machine.
  const host = (await headers()).get("host") ?? "";
  if (!/^(localhost|127[.]0[.]0[.]1)(:[0-9]+)?$/.test(host)) {
    return "Commands can only be run from this machine.";
  }

  return runCommand(message);
}
