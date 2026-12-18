import { useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { APP_CONFIG_URL, DEFAULT_SERMON_TABS } from '../data/content';

export type SermonTab = { label: string; playlistId: string };
export type Series = { name: string; playlistId: string };
type AppConfig = { sermonTabs: SermonTab[]; series: Series[]; youtubeChannelUrl: string };

const DEFAULTS: AppConfig = { sermonTabs: DEFAULT_SERMON_TABS, series: [], youtubeChannelUrl: 'https://www.youtube.com/@BeyondChurch' };
const KEY = 'bc:app-config:v1';

export function useAppConfig() {
  const [config, setConfig] = useState<AppConfig>(DEFAULTS);
  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const cached = await AsyncStorage.getItem(KEY);
        if (cached && alive) setConfig({ ...DEFAULTS, ...JSON.parse(cached) });
      } catch {}
      try {
        const res = await fetch(APP_CONFIG_URL);
        if (!res.ok) return;
        const fresh = await res.json();
        if (!Array.isArray(fresh.sermonTabs) || fresh.sermonTabs.length === 0) return;
        if (alive) setConfig({ ...DEFAULTS, ...fresh });
        await AsyncStorage.setItem(KEY, JSON.stringify(fresh));
      } catch {}
    })();
    return () => {
      alive = false;
    };
  }, []);
  return config;
}
