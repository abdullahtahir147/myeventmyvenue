"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const STORAGE_KEY = "memv-compare";
const MAX_COMPARE = 4;

interface CompareContextValue {
  ids: string[];
  toggle: (id: string) => void;
  has: (id: string) => boolean;
  clear: () => void;
  count: number;
  isFull: boolean;
}

const CompareContext = createContext<CompareContextValue>({
  ids: [],
  toggle: () => {},
  has: () => false,
  clear: () => {},
  count: 0,
  isFull: false,
});

function readCompare(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);

  useEffect(() => {
    setIds(readCompare());
  }, []);

  useEffect(() => {
    function handleStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY) {
        setIds(readCompare());
      }
    }
    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const toggle = useCallback((id: string) => {
    setIds((current) => {
      const already = current.includes(id);
      if (already) {
        const next = current.filter((item) => item !== id);
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        return next;
      }
      // Don't add if already at max
      if (current.length >= MAX_COMPARE) return current;
      const next = [...current, id];
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clear = useCallback(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
    setIds([]);
  }, []);

  const has = useCallback((id: string) => ids.includes(id), [ids]);

  const value = useMemo(
    () => ({
      ids,
      toggle,
      has,
      clear,
      count: ids.length,
      isFull: ids.length >= MAX_COMPARE,
    }),
    [ids, toggle, has, clear]
  );

  return (
    <CompareContext.Provider value={value}>{children}</CompareContext.Provider>
  );
}

export function useCompare() {
  return useContext(CompareContext);
}
