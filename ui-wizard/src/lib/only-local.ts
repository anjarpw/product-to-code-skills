import "server-only";
import { headers } from "next/headers";

/** True when the current request is addressed to this machine. */
export async function isLocallyHosted(): Promise<boolean> {
  const host = (await headers()).get("host") ?? "";
  return /^(localhost|127[.]0[.]0[.]1)(:[0-9]+)?$/.test(host);
}
