// Reads the church's public YouTube upload feed (no API key needed).
// New uploads appear in the app automatically.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { YOUTUBE_CHANNEL_ID } from '../data/content';

export type Sermon = {
  id: string; // YouTube video ID
  title: string; // full YouTube title
  shortTitle: string; // message title only
  series: string | null;
  speaker: string | null;
  publishedAt: string; // ISO date
  thumbnailUrl: string; // 320x180, always exists
  largeThumbnailUrl: string; // 1280x720, exists for HD uploads
  watchUrl: string;
};

const CHANNEL_FEED = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;
const playlistFeed = (id: string) => `https://www.youtube.com/feeds/videos.xml?playlist_id=${id}`;
const CACHE_KEY = 'bc:sermons:v3';

// Splits the church's title format:
//   "Title - Series (Part N) - Speaker - 12.13.26"  or  "Title - Speaker - 12.09.26"
export function splitTitle(full: string) {
  const parts = full.split(/\s+-\s+/).map((p) => p.trim()).filter(Boolean);
  const looksLikeDate = (p?: string) => !!p && /^\d{1,2}\.\d{1,2}\.\d{2,4}$/.test(p);
  if (parts.length >= 4 && looksLikeDate(parts[parts.length - 1])) {
    return { shortTitle: parts.slice(0, parts.length - 3).join(' - '), series: parts[parts.length - 3], speaker: parts[parts.length - 2] };
  }
  if (parts.length === 3 && looksLikeDate(parts[2])) {
    return { shortTitle: parts[0], series: null, speaker: parts[1] };
  }
  return { shortTitle: full, series: null, speaker: null };
}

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
    const title = pick(e, /<title>([^<]*)<\/title>/);
    out.push({
      id,
      title,
      ...splitTitle(title),
      publishedAt: pick(e, /<published>([^<]+)<\/published>/),
      // The feed's own thumbnail is 4:3 with black bars; these are true 16:9.
      thumbnailUrl: `https://i.ytimg.com/vi/${id}/mqdefault.jpg`,
      largeThumbnailUrl: `https://i.ytimg.com/vi/${id}/maxresdefault.jpg`,
      watchUrl: `https://www.youtube.com/watch?v=${id}`,
    });
  }
  return out;
}

export async function loadCachedSermons(key = 'channel'): Promise<Sermon[]> {
  try {
    const raw = await AsyncStorage.getItem(`${CACHE_KEY}:${key}`);
    return raw ? (JSON.parse(raw) as Sermon[]) : [];
  } catch {
    return [];
  }
}

// No playlistId = whole channel (newest upload first). With one = that playlist only.
export async function fetchSermons(playlistId?: string): Promise<Sermon[]> {
  const res = await fetch(playlistId ? playlistFeed(playlistId) : CHANNEL_FEED);
  if (!res.ok) throw new Error(`YouTube feed returned ${res.status}`);
  const sermons = parseFeed(await res.text());
  if (sermons.length === 0) throw new Error('YouTube feed had no videos');
  // Playlists list oldest-first in some cases; always show newest first.
  sermons.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  try {
    await AsyncStorage.setItem(`${CACHE_KEY}:${playlistId ?? 'channel'}`, JSON.stringify(sermons));
  } catch {}
  return sermons;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
