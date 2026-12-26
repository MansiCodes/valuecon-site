import { useCallback, useEffect, useState } from "react";

/** Load admin data on mount and whenever `load` changes (pass a stable / memoized function). */
export function useAdminData<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [attempt, setAttempt] = useState(0);

  const [seen, setSeen] = useState({ load, attempt });
  if (seen.load !== load || seen.attempt !== attempt) {
    setSeen({ load, attempt });
    setLoading(true);
    setError("");
  }

  useEffect(() => {
    let live = true;
    load().then(
      (next) => {
        if (!live) return;
        setData(next);
        setLoading(false);
      },
      (err: Error) => {
        if (!live) return;
        setError(err.message || "Could not load data");
        setLoading(false);
      },
    );
    return () => {
      live = false;
    };
  }, [load, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { data, setData, error, loading, reload };
}
