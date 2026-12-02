import { Suspense } from "react";
import styles from "../aicontext.module.css";
import StandaloneFile from "../standalone-file";

type Props = {
  params: Promise<{ path: string[] }>;
  searchParams: Promise<{ root?: string }>;
};

async function File({ params, searchParams }: Props) {
  const { path } = await params;
  const { root } = await searchParams;
  const filePath = path
    .map((segment) => {
      try {
        return decodeURIComponent(segment);
      } catch {
        return segment;
      }
    })
    .join("/");

  if (!root) return <p role="alert">This page needs the workspace folder (?root=...).</p>;
  return <StandaloneFile rootDirectory={root} filePath={filePath} />;
}

/**
 * One file of a workspace's `.aicontext`, as a page of its own: `/aicontext/<path>?root=<the workspace folder>`.
 * The folder is only passed on: reading it is done by the same guarded server actions as in the workspace.
 */
export default function AicontextPage(props: Props) {
  return (
    <main className={styles.page}>
      <Suspense fallback={<p>Opening...</p>}>
        <File {...props} />
      </Suspense>
    </main>
  );
}
