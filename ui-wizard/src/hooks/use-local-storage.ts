"use client";

import { useSyncExternalStore } from "react";

const CHANGE_EVENT = "local-storage-change";

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange); // other tabs
  window.addEventListener(CHANGE_EVENT, onChange); // this tab
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/** A string kept in localStorage; null on the server and when none is saved. */
export function useLocalStorage(key: string) {
  const value = useSyncExternalStore(
    subscribe,
    () => localStorage.getItem(key),
    () => null,
  );

  function save(next: string) {
    localStorage.setItem(key, next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }

  return [value, save] as const;
}
