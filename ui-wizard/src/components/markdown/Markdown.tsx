"use client";

import { createContext, useContext, type ReactNode } from "react";
import styles from "./markdown.module.css";

/**
 * Shows Markdown formatted: headings, paragraphs, lists, tables, code, quotes and the usual inline marks.
 * It builds React elements itself, so the text can never inject HTML. It is not a full CommonMark parser.
 */
export function Markdown({
  text,
  baseDir,
  onOpenPath,
  hrefBase,
}: {
  text: string;
  baseDir?: string;
  onOpenPath?: (path: string) => void;
  hrefBase?: string;
}) {
  return (
    <LinkContext.Provider value={{ baseDir, onOpenPath, hrefBase }}>
      <div className={styles.markdown}>{parseBlocks(stripFrontmatter(text).split(/\r?\n/))}</div>
    </LinkContext.Provider>
  );
}

// ---------------------------------------------------------------------------------------------------------------
// Links
// ---------------------------------------------------------------------------------------------------------------

/**
 * `baseDir` is the folder of the file being shown, relative to some root (such as `skills/step-1-req-refinement`).
 * A relative link is translated against it into a path from that root. `onOpenPath` opens that path (a tab);
 * `hrefBase` links to it as an address instead (a page whose address mirrors the folder).
 * Without either, a relative link is shown as plain text.
 */
const LinkContext = createContext<{ baseDir?: string; onOpenPath?: (path: string) => void; hrefBase?: string }>({});

/** `dir` + `href` as a path from the root, or null when it leads above the root. */
function translate(dir: string, href: string): string | null {
  const parts: string[] = [];
  for (const part of `${dir}/${href.split(/[?#]/)[0]}`.split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") {
      if (parts.pop() === undefined) return null;
    } else parts.push(part);
  }
  return parts.join("/") || null;
}

function MdLink({ href, children }: { href: string; children: ReactNode }) {
  const { baseDir, onOpenPath, hrefBase } = useContext(LinkContext);

  if (/^(https?:\/\/|mailto:)/i.test(href)) {
    return (
      <a href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  }
  // Other schemes (such as a script address) and links inside the page are not followed.
  if (/^[a-z][a-z0-9+.-]*:/i.test(href) || href.startsWith("#")) return <>{children}</>;

  const target = baseDir !== undefined && (onOpenPath || hrefBase !== undefined) ? translate(baseDir, href) : null;
  if (!target) return <>{children}</>;
  if (!onOpenPath) {
    return (
      <a href={`${hrefBase}/${target.split("/").map(encodeURIComponent).join("/")}`} title={`.claude/${target}`}>
        {children}
      </a>
    );
  }
  return (
    <a
      href={`#${target}`}
      title={`.claude/${target}`}
      onClick={(event) => {
        event.preventDefault();
        onOpenPath!(target);
      }}
    >
      {children}
    </a>
  );
}

const stripFrontmatter = (text: string) => text.replace(/^﻿?---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");

// ---------------------------------------------------------------------------------------------------------------
// Inline
// ---------------------------------------------------------------------------------------------------------------

const INLINE = /(`[^`]+`)|(\*\*[^*]+\*\*)|(\[[^\]]+\]\([^)\s]+\))|(\*[^*\s][^*]*\*)/g;

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(INLINE)) {
    const [token] = match;
    const at = match.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    if (token.startsWith("`")) out.push(<code key={at}>{token.slice(1, -1)}</code>);
    else if (token.startsWith("**")) out.push(<strong key={at}>{inline(token.slice(2, -2))}</strong>);
    else if (token.startsWith("[")) {
      const [, label, url] = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token)!;
      out.push(
        <MdLink key={at} href={url}>
          {inline(label)}
        </MdLink>,
      );
    } else out.push(<em key={at}>{inline(token.slice(1, -1))}</em>);
    last = at + token.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

// ---------------------------------------------------------------------------------------------------------------
// Blocks
// ---------------------------------------------------------------------------------------------------------------

const FENCE = /^\s*```(.*)$/;
const HEADING = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const RULE = /^\s*([-*_])(\s*\1){2,}\s*$/;
const ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const TABLE_SEPARATOR = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;

const isTableStart = (lines: string[], i: number) => lines[i].includes("|") && i + 1 < lines.length && TABLE_SEPARATOR.test(lines[i + 1]);

/** Cells of one table row; `\|` is a pipe inside a cell. */
function cellsOf(line: string): string[] {
  const trimmed = line.trim().replace(/^\|/, "").replace(/(?<!\\)\|$/, "");
  return trimmed.split(/(?<!\\)\|/).map((cell) => cell.replace(/\\\|/g, "|").trim());
}

const startsBlock = (lines: string[], i: number) =>
  FENCE.test(lines[i]) || HEADING.test(lines[i]) || RULE.test(lines[i]) || /^\s*>/.test(lines[i]) || ITEM.test(lines[i]) || isTableStart(lines, i);

function parseBlocks(lines: string[]): ReactNode[] {
  const blocks: ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const key = i;
    if (!line.trim()) {
      i++;
      continue;
    }

    if (FENCE.test(line)) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) body.push(lines[i++]);
      i++; // the closing fence
      blocks.push(
        <pre key={key}>
          <code>{body.join("\n")}</code>
        </pre>,
      );
      continue;
    }

    const heading = HEADING.exec(line);
    if (heading) {
      const Tag = `h${heading[1].length}` as "h1";
      blocks.push(<Tag key={key}>{inline(heading[2])}</Tag>);
      i++;
      continue;
    }

    if (RULE.test(line)) {
      blocks.push(<hr key={key} />);
      i++;
      continue;
    }

    if (isTableStart(lines, i)) {
      const head = cellsOf(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes("|")) rows.push(cellsOf(lines[i++]));
      blocks.push(
        <div key={key} className={styles.table}>
          <table>
            <thead>
              <tr>
                {head.map((cell, c) => (
                  <th key={c}>{inline(cell)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r}>
                  {row.map((cell, c) => (
                    <td key={c}>{inline(cell)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }

    if (/^\s*>/.test(line)) {
      const quoted: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) quoted.push(lines[i++].replace(/^\s*>\s?/, ""));
      blocks.push(<blockquote key={key}>{parseBlocks(quoted)}</blockquote>);
      continue;
    }

    if (ITEM.test(line)) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim() && (ITEM.test(lines[i]) || /^\s+\S/.test(lines[i]))) items.push(lines[i++]);
      blocks.push(<List key={key} lines={items} />);
      continue;
    }

    const paragraph: string[] = [];
    while (i < lines.length && lines[i].trim() && (paragraph.length === 0 || !startsBlock(lines, i))) paragraph.push(lines[i++].trim());
    blocks.push(<p key={key}>{inline(paragraph.join(" "))}</p>);
  }
  return blocks;
}

/** A list; a more indented item belongs to the item above it. */
function List({ lines }: { lines: string[] }) {
  const first = ITEM.exec(lines[0])!;
  const baseIndent = first[1].length;
  const isOrdered = /\d/.test(first[2]);
  const items: { text: string[]; children: string[] }[] = [];

  for (const line of lines) {
    const match = ITEM.exec(line);
    if (match && match[1].length <= baseIndent) items.push({ text: [match[3]], children: [] });
    else if (items.length) {
      const current = items[items.length - 1];
      // Deeper items start a nested list; other indented lines continue the item's own text.
      if (match || current.children.length) current.children.push(line);
      else current.text.push(line.trim());
    }
  }

  const Tag = isOrdered ? "ol" : "ul";
  return (
    <Tag>
      {items.map((item, n) => (
        <li key={n}>
          {inline(item.text.join(" "))}
          {item.children.length > 0 && <List lines={item.children} />}
        </li>
      ))}
    </Tag>
  );
}
