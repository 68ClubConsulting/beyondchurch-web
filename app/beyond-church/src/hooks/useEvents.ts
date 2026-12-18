import { useCallback, useEffect, useState } from 'react';
import { ChurchEvent, fetchEvents, loadCachedEvents } from '../services/events';

export function useEvents() {
  const [events, setEvents] = useState<ChurchEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const cached = await loadCachedEvents();
    if (cached.length) setEvents(cached);
    try {
      setEvents(await fetchEvents());
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not load events');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { events, loading, error, reload: load };
}
