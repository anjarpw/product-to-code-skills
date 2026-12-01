import WorkspaceView from "./workspace-view";

// The name is only known at request time, so this route may block on it.
export const instant = false;

export default async function WorkspacePage({ params }: PageProps<"/workspaces/[name]">) {
  const { name } = await params;

  return <WorkspaceView name={decodeURIComponent(name)} />;
}
