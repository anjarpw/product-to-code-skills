/**
 * The IDs and question keys of steps 1 to 3: a prefix, a hyphen and three digits, such as `REQ-001`.
 * The notation is described in agents/.claude/doc/id-notation.md. No Node modules here, so the browser
 * can use it too.
 */
export const ID_PREFIXES = {
  // step 1
  QRQ: { step: 1, label: "question" },
  ACT: { step: 1, label: "actor" },
  ENT: { step: 1, label: "entity" },
  REQ: { step: 1, label: "requirement" },
  ACC: { step: 1, label: "acceptance criterion" },
  NFR: { step: 1, label: "non-functional requirement" },
  DOD: { step: 1, label: "definition of done item" },
  // step 2
  QAR: { step: 2, label: "question" },
  ADR: { step: 2, label: "architecture decision" },
  USC: { step: 2, label: "use case" },
  API: { step: 2, label: "endpoint" },
  SVC: { step: 2, label: "external service" },
  CTY: { step: 2, label: "content type" },
  // step 3
  QIM: { step: 3, label: "question" },
  CONV: { step: 3, label: "coding convention" },
} as const;

export type IdPrefix = keyof typeof ID_PREFIXES;
export type ItemId = `${IdPrefix}-${string}`;

/**
 * The string pattern of one ID, built from the list. The first group is the prefix, the second the number.
 * It is not anchored: wrap it in `^…$` to test a whole string.
 */
export const ID_PATTERN = `(${Object.keys(ID_PREFIXES).join("|")})-([0-9]{3})`;

const WHOLE_ID = new RegExp(`^${ID_PATTERN}$`);
// Not part of a longer word or number: "XREQ-001" and "REQ-0012" are not IDs.
const IDS_IN_TEXT = new RegExp(`(?<![A-Za-z0-9])${ID_PATTERN}(?![A-Za-z0-9])`, "g");

export function isItemId(text: string): text is ItemId {
  return WHOLE_ID.test(text);
}

/** The parts of an ID, or null when the text is not one. */
export function parseItemId(text: string): { prefix: IdPrefix; number: number } | null {
  const match = WHOLE_ID.exec(text);
  return match ? { prefix: match[1] as IdPrefix, number: Number(match[2]) } : null;
}

export type Token = { text: string; isId: boolean };

/** Cuts a text into its IDs and the pieces between them. Joined again, they give the text back. */
export function tokenizeIds(text: string): Token[] {
  const tokens: Token[] = [];
  let end = 0;
  for (const match of text.matchAll(IDS_IN_TEXT)) {
    if (match.index > end) tokens.push({ text: text.slice(end, match.index), isId: false });
    tokens.push({ text: match[0], isId: true });
    end = match.index + match[0].length;
  }
  if (end < text.length) tokens.push({ text: text.slice(end), isId: false });
  return tokens;
}

/** Every ID mentioned in a text, in order, repeats included. */
export function findItemIds(text: string): ItemId[] {
  return Array.from(text.matchAll(IDS_IN_TEXT), (match) => match[0] as ItemId);
}
