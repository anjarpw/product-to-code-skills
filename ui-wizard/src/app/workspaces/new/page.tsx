import styles from "./new-workspace.module.css";
import NewWorkspaceForm from "./new-workspace-form";

export default function NewWorkspacePage() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <h1>New workspace</h1>
        <NewWorkspaceForm />
      </div>
    </main>
  );
}
