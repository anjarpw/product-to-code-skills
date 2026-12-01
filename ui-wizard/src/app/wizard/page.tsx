import styles from "../page.module.css";
import WizardDemo from "./wizard-demo";

export default function WizardPage() {
  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <h1>Wizard</h1>
        <WizardDemo />
      </div>
    </main>
  );
}
