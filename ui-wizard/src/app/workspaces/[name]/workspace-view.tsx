"use client";

import Link from "next/link";
import { useWorkspaces } from "@/lib/workspaces";
import WorkspaceProgress from "./workspace-progress";

export default function WorkspaceView({ name }: { name: string }) {
  const { workspaces, isLoaded } = useWorkspaces();
  const workspace = workspaces.find((candidate) => candidate.name === name);

  return (
    <>
      <Link href="/">← All workspaces</Link>
      <h1>{name}</h1>
      {workspace ? (
        <>
          <p>
            Root directory: <code>{workspace.rootDirectory}</code>
          </p>
          <WorkspaceProgress rootDirectory={workspace.rootDirectory} />
        </>
      ) : (
        isLoaded && <p role="alert">There is no workspace with this name.</p>
      )}
    </>
  );
}
