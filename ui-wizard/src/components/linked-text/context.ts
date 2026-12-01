"use client";

import { createContext } from "react";

/**
 * What an ID in a text does:
 * - a function: it is a link, and clicking calls it with the ID
 * - `false`: it is plain text, as inside a detail popup, which opens no further detail
 * - `null` (no provider): it looks like a link but does nothing
 */
export const OpenIdContext = createContext<((id: string) => void) | false | null>(null);
