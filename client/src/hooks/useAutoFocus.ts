import { useCallback, useEffect, useRef } from 'react';

export function useAutoFocus<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  const focus = useCallback((options?: { select?: boolean }) => {
    ref.current?.focus({ preventScroll: true });
    if (options?.select && ref.current instanceof HTMLInputElement) {
      ref.current.select();
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => focus(), 40);
    return () => window.clearTimeout(timer);
  }, [focus]);

  return { ref, focus };
}
