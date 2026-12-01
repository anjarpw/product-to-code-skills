import { useCallback, useRef, useState } from "react";

type ProcessWrapper = <TIn extends unknown[], TOut>(
  fn: (...input: TIn) => Promise<TOut>,
  ...input: TIn
) => Promise<TOut | undefined>;

/**
 * Returns a function that runs any async function, whether one is running, and `cancel`.
 * Cancelling stops waiting: the call resolves to undefined, but work already started,
 * such as a server action, still runs to the end.
 */
export function useAsyncProcessWithPending(): [ProcessWrapper, boolean, () => void] {
  const [pending, setPending] = useState(false);
  const cancelRef = useRef<() => void>(() => {});

  const wrapper = useCallback(
    async <TIn extends unknown[], TOut>(fn: (...input: TIn) => Promise<TOut>, ...input: TIn) => {
      setPending(true);
      const cancelled = new Promise<undefined>((resolve) => {
        cancelRef.current = () => resolve(undefined);
      });
      try {
        return await Promise.race([fn(...input), cancelled]);
      } finally {
        setPending(false);
      }
    },
    [], // setPending never changes, and fn and input arrive as arguments
  );

  const cancel = useCallback(() => cancelRef.current(), []);

  return [wrapper, pending, cancel];
}
