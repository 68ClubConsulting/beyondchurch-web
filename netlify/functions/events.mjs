// GET /api/events
// Returns upcoming PUBLISHED events from PCO Calendar for the app and website.
// Keys live in Netlify environment variables (PCO_APP_ID, PCO_SECRET), never in the app.

const PCO = 'https://api.planningcenteronline.com/calendar/v2';
const MAX_EVENTS = 30;

const headers = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*', // public data; lets beyondchurch.org read it
  // Browsers cache 5 min; Netlify's CDN caches 10 min so PCO isn't hit on every open.
  'Cache-Control': 'public, max-age=300',
  'Netlify-CDN-Cache-Control': 'public, s-maxage=600, stale-while-revalidate=3600',
};

const stripHtml = (s) =>
  (s || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export default async () => {
  const { PCO_APP_ID, PCO_SECRET } = process.env;
  if (!PCO_APP_ID || !PCO_SECRET) {
    return new Response(JSON.stringify({ error: 'PCO keys not configured' }), { status: 500, headers });
  }
  const auth = 'Basic ' + Buffer.from(`${PCO_APP_ID}:${PCO_SECRET}`).toString('base64');

  const events = [];
  const seenEvents = new Set(); // recurring events: keep only the next occurrence
  let url = `${PCO}/event_instances?filter=future&order=starts_at&include=event&per_page=100`;
  let pages = 0;

  try {
    while (url && events.length < MAX_EVENTS && pages < 5) {
      pages++;
      const res = await fetch(url, { headers: { Authorization: auth } });
      if (!res.ok) throw new Error(`PCO ${res.status}`);
      const body = await res.json();
      const parents = new Map((body.included || []).filter((i) => i.type === 'Event').map((e) => [e.id, e.attributes]));

      for (const inst of body.data || []) {
        const ev = parents.get(inst.relationships?.event?.data?.id);
        // Only events marked "Available on Church Center" are public.
        if (!ev || !ev.visible_in_church_center) continue;
        const eventId = inst.relationships.event.data.id;
        if (seenEvents.has(eventId)) continue;
        seenEvents.add(eventId);
        const a = inst.attributes;
        events.push({
          id: inst.id,
          eventId,
          name: a.name || ev.name,
          startsAt: a.published_starts_at || a.starts_at,
          endsAt: a.published_ends_at || a.ends_at,
          allDay: !!a.all_day_event,
          location: a.location || null,
          recurrence: a.compact_recurrence_description || null,
          summary: ev.summary || null,
          description: stripHtml(ev.description) || null,
          imageUrl: ev.image_url || null,
          featured: !!ev.featured,
          registrationUrl: ev.registration_url || null,
          churchCenterUrl: a.church_center_url || null,
        });
        if (events.length >= MAX_EVENTS) break;
      }
      url = body.links?.next || null;
    }
  } catch (e) {
    return new Response(JSON.stringify({ error: 'Could not load events', detail: String(e.message || e) }), {
      status: 502,
      headers: { ...headers, 'Cache-Control': 'no-store' },
    });
  }

  return new Response(JSON.stringify({ updatedAt: new Date().toISOString(), events }), { status: 200, headers });
};
