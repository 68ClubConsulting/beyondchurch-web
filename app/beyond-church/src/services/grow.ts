// Grow tab content (weekly devotional plan + Bible-in-a-year link), served by the
// Netlify data service from public/grow/current.json. Editing that file updates
// the app without an app release.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GROW_URL } from '../data/content';

export type Reading = { label: string; ref: string };

export type GrowDay = {
  day: number;
  weekday: string;
  title: string;
  readings: Reading[];
  body: string[];
  action: string;
};

export type GrowWeek = {
  id: string;
  startDate: string; // YYYY-MM-DD, the Monday
  title: string;
  message: string;
  speaker?: string;
  days: GrowDay[];
};

export type GrowContent = {
  updatedAt: string;
  week: GrowWeek | null;
  yearPlan: { title: string; subtitle?: string; url: string } | null;
  bibleVersion: { id: number; abbr: string };
};

const CACHE_KEY = 'bc:grow:v1';
const DONE_KEY = 'bc:grow:done:v1';

export async function loadCachedGrow(): Promise<GrowContent | null> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as GrowContent) : null;
  } catch {
    return null;
  }
}

export async function fetchGrow(): Promise<GrowContent> {
  const res = await fetch(GROW_URL);
  if (!res.ok) throw new Error(`Grow content returned ${res.status}`);
  const body = (await res.json()) as GrowContent;
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(body));
  } catch {}
  return body;
}

// Opens the passage at bible.com, which hands off to the YouVersion Bible app when installed.
export function bibleUrl(ref: string, version: GrowContent['bibleVersion']) {
  return `https://www.bible.com/bible/${version.id}/${ref}.${version.abbr}`;
}

// Which day of the week's plan is "today" (Mon = day 1 ... Fri = day 5).
// Before the week starts: day 1. Weekend or after: day 5.
export function todayIndex(week: GrowWeek, now = new Date()): number {
  const [y, m, d] = week.startDate.split('-').map(Number);
  const start = new Date(y, m - 1, d);
  const diff = Math.floor((now.getTime() - start.getTime()) / 86400000);
  return Math.max(0, Math.min(diff, week.days.length - 1));
}

// Completed days, stored on the device only.
export async function loadDone(): Promise<Record<string, boolean>> {
  try {
    const raw = await AsyncStorage.getItem(DONE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export async function setDone(key: string, value: boolean) {
  const all = await loadDone();
  if (value) all[key] = true;
  else delete all[key];
  try {
    await AsyncStorage.setItem(DONE_KEY, JSON.stringify(all));
  } catch {}
  return all;
}

export const doneKey = (weekId: string, day: number) => `${weekId}:${day}`;
