"use client";

import Link from "next/link";
import { useWorkspaces } from "@/lib/workspaces";
import styles from "./page.module.css";

export default function WorkspaceList() {
  const { workspaces } = useWorkspaces();

  return (
    <>
      {workspaces.length === 0 ? (
        <p>No workspaces yet.</p>
      ) : (
        <ul className={styles.workspaces}>
          {workspaces.map(({ name, rootDirectory }) => (
            <li key={name}>
              <Link href={`/workspaces/${encodeURIComponent(name)}`}>
                <strong>{name}</strong>
                <code>{rootDirectory}</code>
              </Link>
            </li>
          ))}
        </ul>
      )}
      <Link href="/workspaces/new" className={styles.button}>
        Register new workspace
      </Link>
    </>
  );
}
