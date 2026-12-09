"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ApiError, api } from "@/lib/api";

/** Refetches whenever a mutation anywhere in the app announces a data change. */
export function useDataChanged(callback: () => void) {
  const ref = useRef(callback);
  ref.current = callback;

  useEffect(() => {
    const handler = () => ref.current();
    window.addEventListener("waypoint:data-changed", handler);
    return () => window.removeEventListener("waypoint:data-changed", handler);
  }, []);
}

type FetchState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  setData: React.Dispatch<React.SetStateAction<T | null>>;
};

export function useApiResource<T>(
  path: string,
  options: { listenForChanges?: boolean } = {},
): FetchState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const listen = options.listenForChanges !== false;

  const refresh = useCallback(async () => {
    try {
      setError(null);
      const result = await api.get<T>(path);
      setData(result);
    } catch (caught) {
      setError(caught instanceof ApiError ? caught.message : "Could not load data");
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    setLoading(true);
    void refresh();
  }, [refresh]);

  useDataChanged(
    useCallback(() => {
      if (listen) void refresh();
    }, [listen, refresh]),
  );

  return { data, loading, error, refresh, setData };
}

export function useDebouncedValue<T>(value: T, delay = 250) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  return debounced;
}
