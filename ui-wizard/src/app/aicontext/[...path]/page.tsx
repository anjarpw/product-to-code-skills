import styles from "../aicontext.module.css";
import StandaloneFile from "../standalone-file";

/**
 * One file of a workspace's `.aicontext`, as a page of its own: `/aicontext/<path>?root=<the workspace folder>`.
 * The folder is only passed on: reading it is done by the same guarded server actions as in the workspace.
 */
export default async function AicontextPage({
  params,
  searchParams,
}: {
  params: Promise<{ path: string[] }>;
  searchParams: Promise<{ root?: string }>;
}) {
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

  return (
    <main className={styles.page}>
      {root ? <StandaloneFile rootDirectory={root} filePath={filePath} /> : <p role="alert">This page needs the workspace folder (?root=...).</p>}
    </main>
  );
}
