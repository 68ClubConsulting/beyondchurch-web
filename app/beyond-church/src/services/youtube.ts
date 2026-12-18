// Reads the church's public YouTube upload feed (no API key needed).
// New uploads appear in the app automatically.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { YOUTUBE_CHANNEL_ID } from '../data/content';

export type Sermon = {
  id: string; // YouTube video ID
  title: string;
  publishedAt: string; // ISO date
  thumbnailUrl: string;
  watchUrl: string;
};

const FEED_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;
const CACHE_KEY = 'bc:sermons:v1';

const decode = (s: string) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");

const pick = (block: string, re: RegExp) => {
  const m = block.match(re);
  return m ? decode(m[1].trim()) : '';
};

export function parseFeed(xml: string): Sermon[] {
  const entries = xml.split('<entry>').slice(1);
  const out: Sermon[] = [];
  for (const e of entries) {
    // Skip YouTube Shorts; the app shows full messages only.
    if (/href="https:\/\/www\.youtube\.com\/shorts\//.test(e)) continue;
    const id = pick(e, /<yt:videoId>([^<]+)<\/yt:videoId>/);
    if (!id) continue;
    out.push({
      id,
      title: pick(e, /<title>([^<]*)<\/title>/),
      publishedAt: pick(e, /<published>([^<]+)<\/published>/),
      thumbnailUrl:
        pick(e, /<media:thumbnail[^>]*url="([^"]+)"/) ||
        `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      watchUrl: `https://www.youtube.com/watch?v=${id}`,
    });
  }
  return out;
}

export async function loadCachedSermons(): Promise<Sermon[]> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as Sermon[]) : [];
  } catch {
    return [];
  }
}

export async function fetchSermons(): Promise<Sermon[]> {
  const res = await fetch(FEED_URL);
  if (!res.ok) throw new Error(`YouTube feed returned ${res.status}`);
  const sermons = parseFeed(await res.text());
  if (sermons.length === 0) throw new Error('YouTube feed had no videos');
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(sermons));
  } catch {}
  return sermons;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
