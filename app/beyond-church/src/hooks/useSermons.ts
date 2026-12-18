import { useCallback, useEffect, useState } from 'react';
import { Sermon, fetchSermons, loadCachedSermons } from '../services/youtube';

export function useSermons() {
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const cached = await loadCachedSermons();
    if (cached.length) setSermons(cached);
    try {
      setSermons(await fetchSermons());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load messages');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { sermons, loading, error, reload: load };
}
