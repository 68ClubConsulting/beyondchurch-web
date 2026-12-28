import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { GrowContent, fetchGrow, loadCachedGrow, loadDone } from '../services/grow';

export function useGrow() {
  const [content, setContent] = useState<GrowContent | null>(null);
  const [done, setDoneState] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const cached = await loadCachedGrow();
    if (cached) setContent(cached);
    try {
      setContent(await fetchGrow());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load Grow');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Refresh check marks whenever the screen comes back into view.
  useFocusEffect(
    useCallback(() => {
      loadDone().then(setDoneState);
    }, [])
  );

  return { content, done, loading, error, reload: load };
}
