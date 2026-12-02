"use client";

import { useCallback } from "react";
import { IdDetailProvider } from "@/components/id-detail";
import { getDetail } from "../workspaces/[name]/actions";
import FileTab from "../workspaces/[name]/file-tab";

/** The same file view as a workspace tab, without the tab bar and without a link to itself. */
export default function StandaloneFile({ rootDirectory, filePath }: { rootDirectory: string; filePath: string }) {
  // IDs in the file open their detail, as in the workspace.
  const loadDetail = useCallback((id: string) => getDetail(rootDirectory, id), [rootDirectory]);

  return (
    <IdDetailProvider load={loadDetail}>
      <FileTab rootDirectory={rootDirectory} filePath={filePath} showPageLink={false} />
    </IdDetailProvider>
  );
}
