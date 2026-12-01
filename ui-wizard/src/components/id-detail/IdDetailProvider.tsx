"use client";

import { useCallback, useRef, useState, type ReactNode } from "react";
import { JsonView } from "@/components/json-view";
import { OpenIdContext } from "@/components/linked-text/context";
import type { Definition } from "@/lib/step-commands/definitions";
import styles from "./id-detail.module.css";

export type DetailResult = { detail: Definition | null } | { error: string };

type Shown = { id: string; result: DetailResult | null };

/** Opens the modal as soon as it appears. Defined outside, so it runs only then. */
function showModal(dialog: HTMLDialogElement | null) {
  if (dialog && !dialog.open) dialog.showModal();
}

function Content({ result }: { result: DetailResult | null }) {
  if (!result) return <p>Loading...</p>;
  if ("error" in result) return <p role="alert">{result.error}</p>;
  const { detail } = result;
  if (!detail) return <p>No definition of this ID was found in the workspace.</p>;

  return (
    <>
      <p className={styles.source}>
        {detail.kind}, step {detail.step}, from {detail.file}
        {detail.parent && `, part of ${detail.parent}`}
      </p>
      {/* No detail of detail: no Detail buttons here, and (through the context) no links. */}
      <JsonView json={detail.value} allowDetail={false} />
    </>
  );
}

/** Makes every ID below it a link that shows the ID's detail, as `load` returns it, in a popup. */
export function IdDetailProvider({ load, children }: { load: (id: string) => Promise<DetailResult>; children: ReactNode }) {
  const [shown, setShown] = useState<Shown | null>(null);
  const latestRequest = useRef(0);

  const open = useCallback(
    async (id: string) => {
      const request = ++latestRequest.current;
      setShown({ id, result: null });
      const result = await load(id).catch(() => ({ error: "Could not reach the server." }));
      // The popup may have been closed, or opened for another ID, while loading.
      if (request === latestRequest.current) setShown({ id, result });
    },
    [load],
  );

  function close() {
    latestRequest.current++;
    setShown(null);
  }

  return (
    <OpenIdContext.Provider value={open}>
      {children}
      {shown && (
        <OpenIdContext.Provider value={false}>
          <dialog ref={showModal} className={styles.dialog} aria-label={shown.id} onClose={close}>
            <div className={styles.header}>
              <strong>{shown.id}</strong>
              <button type="button" onClick={close}>
                Close
              </button>
            </div>
            <Content result={shown.result} />
          </dialog>
        </OpenIdContext.Provider>
      )}
    </OpenIdContext.Provider>
  );
}
