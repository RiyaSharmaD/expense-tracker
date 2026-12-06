import { useEffect, useRef, useState } from 'react';

/**
 * Persist React state to window.localStorage with debounced writes.
 * Flushes pending writes on unmount or page unload to avoid losing recent edits.
 */
export function useLocalStorage(key, initialValue, delay = 300) {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item !== null ? JSON.parse(item) : initialValue;
    } catch {
      return initialValue;
    }
  });

  const isFirstRender = useRef(true);
  const latestValueRef = useRef(storedValue);
  const hasPendingWriteRef = useRef(false);

  useEffect(() => {
    latestValueRef.current = storedValue;

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    hasPendingWriteRef.current = true;
    const timerId = window.setTimeout(() => {
      try {
        window.localStorage.setItem(key, JSON.stringify(latestValueRef.current));
      } catch {
        // Ignore quota or storage access errors cleanly
      } finally {
        hasPendingWriteRef.current = false;
      }
    }, delay);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [key, storedValue, delay]);

  useEffect(() => {
    const flushPendingWrite = () => {
      if (!hasPendingWriteRef.current) {
        return;
      }
      try {
        window.localStorage.setItem(key, JSON.stringify(latestValueRef.current));
      } catch {
        // Ignore storage errors during unload
      } finally {
        hasPendingWriteRef.current = false;
      }
    };

    window.addEventListener('beforeunload', flushPendingWrite);
    return () => {
      window.removeEventListener('beforeunload', flushPendingWrite);
      flushPendingWrite();
    };
  }, [key]);

  return [storedValue, setStoredValue];
}
