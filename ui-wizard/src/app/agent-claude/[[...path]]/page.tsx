import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { CodeView } from "@/components/code-view/CodeView";
import { JsonTree } from "@/components/json-tree/JsonTree";
import { Markdown } from "@/components/markdown/Markdown";
import { isLocallyHosted } from "@/lib/only-local";
import { listClaudeDir, readClaudeFile } from "@/lib/read-claude-file";
import styles from "../agent-claude.module.css";

/** Where this page lives: `/agent-claude/<path>` shows `agents/.claude/<path>`. */
const ROOT = "/agent-claude";

const decode = (segment: string) => {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
};

/** The path under `.claude` the address stands for, as segments. */
async function segmentsOf(params: Promise<{ path?: string[] }>): Promise<string[]> {
  const { path = [] } = await params;
  return path.map(decode);
}

function Breadcrumb({ segments }: { segments: string[] }) {
  return (
    <nav className={styles.breadcrumb} aria-label="Path">
      <Link href={ROOT}>agent/.claude</Link>
      {segments.map((segment, index) => (
        <span key={index}>
          {" / "}
          <Link href={`${ROOT}/${segments.slice(0, index + 1).map(encodeURIComponent).join("/")}`}>{segment}</Link>
        </span>
      ))}
    </nav>
  );
}

async function Content({ params }: { params: Promise<{ path?: string[] }> }) {
  if (!(await isLocallyHosted())) notFound();
  const segments = await segmentsOf(params);
  const relative = segments.join("/");

  // A folder: list what is in it.
  const entries = await listClaudeDir(relative);
  if (entries) {
    return (
      <>
        <Breadcrumb segments={segments} />
        <ul className={styles.listing}>
          {entries.map(({ name, isDirectory }) => (
            <li key={name}>
              <Link href={`${ROOT}/${[...segments, name].map(encodeURIComponent).join("/")}`}>
                {isDirectory ? "📁 " : ""}
                {name}
                {isDirectory ? "/" : ""}
              </Link>
            </li>
          ))}
        </ul>
      </>
    );
  }

  // A file: shown formatted when it is Markdown, as text otherwise.
  const text = await readClaudeFile(relative);
  if (text === null) notFound();

  let body;
  if (/\.md$/i.test(relative)) {
    // The address mirrors the folder, so a relative link becomes a real link to the page of that file.
    body = <Markdown text={text} baseDir={segments.slice(0, -1).join("/")} hrefBase={ROOT} />;
  } else {
    let shown = text;
    let json: unknown;
    let isJson = false;
    if (/\.json$/i.test(relative)) {
      try {
        json = JSON.parse(text.replace(/^﻿/, ""));
        isJson = true;
        shown = JSON.stringify(JSON.parse(text.replace(/^﻿/, "")), null, 2);
      } catch {
        // not valid JSON: show it as it is
        isJson = false;
      }
    }
    if (isJson) body = <JsonTree value={json} />;
    else if (/\.tsx?$/i.test(relative)) body = <CodeView text={shown} />;
    else body = <pre className={styles.text}>{shown}</pre>;
  }

  return (
    <>
      <Breadcrumb segments={segments} />
      <hr className={styles.separator} />
      {body}
    </>
  );
}

/** Every file of `agents/.claude`, at the same path under `/agent-claude/`. */
export default function AgentClaudePage({ params }: { params: Promise<{ path?: string[] }> }) {
  return (
    <main className={styles.page}>
      <Suspense fallback={<p>Opening...</p>}>
        <Content params={params} />
      </Suspense>
    </main>
  );
}
