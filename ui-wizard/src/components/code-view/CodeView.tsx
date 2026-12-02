import type { ReactNode } from "react";
import { ExpandablePre } from "@/components/expandable-pre/ExpandablePre";
import styles from "./code-view.module.css";

const KEYWORDS = new Set(
  (
    "abstract as async await break case catch class const continue declare default delete do else enum export extends " +
    "finally for from function get if implements import in infer instanceof interface is keyof let namespace new of " +
    "private protected public readonly return satisfies set static switch throw try type typeof var while yield"
  ).split(" "),
);
const BUILT_INS = new Set("string number boolean unknown any never void object bigint symbol null undefined true false this".split(" "));

// One pass over the text; the groups are, in order: comment, string, number, word.
const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(\b\d[\d_]*(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)/g;

/** The text with comments, strings, numbers, keywords, types and calls wrapped in colored spans. */
function highlight(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;

  for (const match of text.matchAll(TOKEN)) {
    const at = match.index ?? 0;
    const [token, comment, string, number, word] = match;
    if (at > last) out.push(text.slice(last, at));

    let kind: keyof typeof styles | null = null;
    if (comment) kind = "comment";
    else if (string) kind = "string";
    else if (number) kind = "number";
    else if (word) {
      if (KEYWORDS.has(word)) kind = "keyword";
      else if (BUILT_INS.has(word)) kind = "builtin";
      else if (/^[A-Z]/.test(word)) kind = "type";
      else if (text[at + token.length] === "(") kind = "call";
    }

    out.push(kind ? <span key={at} className={styles[kind]}>{token}</span> : token);
    last = at + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** TypeScript source in color, collapsed to its first lines with a button to expand. */
export function CodeView({ text, collapsedHeight = 480 }: { text: string; collapsedHeight?: number }) {
  return (
    <ExpandablePre collapsedHeight={collapsedHeight}>
      <code>{highlight(text)}</code>
    </ExpandablePre>
  );
}
