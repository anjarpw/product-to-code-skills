"use server";

import { headers } from "next/headers";
import { runCommand } from "@/lib/run-command";

export type ChatState = { output: string };

export async function sendMessage(
  _previous: ChatState,
  formData: FormData,
): Promise<ChatState> {
  // This runs real commands, so only accept requests addressed to this machine.
  const host = (await headers()).get("host") ?? "";
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(host)) {
    return { output: "Commands can only be run from this machine." };
  }

  const message = String(formData.get("message") ?? "");
  return { output: await runCommand(message) };
}
