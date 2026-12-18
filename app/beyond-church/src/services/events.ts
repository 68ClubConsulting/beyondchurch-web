// Upcoming published events from PCO Calendar, via the Netlify data service.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { DATA_API_BASE } from '../data/content';

export type ChurchEvent = {
  id: string;
  eventId: string;
  name: string;
  startsAt: string;
  endsAt: string;
  allDay: boolean;
  location: string | null;
  recurrence: string | null;
  summary: string | null;
  description: string | null;
  imageUrl: string | null;
  featured: boolean;
  registrationUrl: string | null;
  churchCenterUrl: string | null;
};

const CACHE_KEY = 'bc:events:v1';

export async function loadCachedEvents(): Promise<ChurchEvent[]> {
  try {
    const raw = await AsyncStorage.getItem(CACHE_KEY);
    return raw ? (JSON.parse(raw) as ChurchEvent[]) : [];
  } catch {
    return [];
  }
}

export async function fetchEvents(): Promise<ChurchEvent[]> {
  const res = await fetch(`${DATA_API_BASE}/events`);
  if (!res.ok) throw new Error(`Events service returned ${res.status}`);
  const body = (await res.json()) as { events?: ChurchEvent[] };
  const events = body.events ?? [];
  try {
    await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(events));
  } catch {}
  return events;
}

export function eventDateParts(iso: string) {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString('en-US', { day: 'numeric' }),
    month: d.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
    time: d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
  };
}
