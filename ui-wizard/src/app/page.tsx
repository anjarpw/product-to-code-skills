import styles from "./page.module.css";
import WorkspaceList from "./workspace-list";

export default function Home() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <h1>Workspaces</h1>
        <WorkspaceList />
      </div>
    </main>
  );
}
