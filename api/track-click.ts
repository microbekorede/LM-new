import { bodyOf, isAdmin, json, listRecords, safeText, unauthorized, withinRateLimit, writeRecord } from './_shared';

type ClickRecord = { createdAt: string; [key: string]: unknown };

export async function GET(request: Request) {
  if (!isAdmin(request)) return unauthorized();
  try {
    const all = await listRecords<ClickRecord>('click/');
    all.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    return json(200, { clicks: all.slice(0, 250), total: all.length });
  } catch (error) {
    console.error('[track-click] Read failed:', error);
    return json(500, { message: 'Click activity could not be loaded.' });
  }
}

export async function POST(request: Request) {
  try {
    if (!(await withinRateLimit(request, 'click', 60, 60 * 1000))) return json(429, { message: 'Too many requests. Please wait and try again.' });
    const body = await bodyOf(request);
    if (!body) return json(400, { message: 'Invalid request body.' });
    const id = crypto.randomUUID();
    const click = {
      id, label: safeText(body.label, 100) || 'Unnamed click',
      destination: safeText(body.destination, 300), page: safeText(body.page, 120) || '/',
      createdAt: new Date().toISOString(),
    };
    await writeRecord(`click/${id}.json`, click);
    return json(201, { ok: true });
  } catch (error) {
    console.error('[track-click] Request failed:', error);
    return json(500, { message: 'Click tracking is temporarily unavailable.' });
  }
}
