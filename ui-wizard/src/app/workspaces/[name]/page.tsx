import styles from "../../page.module.css";
import WorkspaceView from "./workspace-view";

// The name is only known at request time, so this route may block on it.
export const instant = false;

export default async function WorkspacePage({ params }: PageProps<"/workspaces/[name]">) {
  const { name } = await params;

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <WorkspaceView name={decodeURIComponent(name)} />
      </div>
    </main>
  );
}
