import { bodyOf, isAdmin, json, listRecords, safeText, unauthorized, validPhone, withinRateLimit, writeRecord } from './_shared';

type ContactRecord = { createdAt: string; [key: string]: unknown };

export async function GET(request: Request) {
  if (!isAdmin(request)) return unauthorized();
  try {
    const messages = await listRecords<ContactRecord>('contact/');
    messages.sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
    return json(200, { messages });
  } catch (error) {
    console.error('[contact] Read failed:', error);
    return json(500, { message: 'Contact messages could not be loaded.' });
  }
}

export async function POST(request: Request) {
  try {
    if (!(await withinRateLimit(request, 'contact', 5, 60 * 60 * 1000))) return json(429, { message: 'Too many requests. Please wait and try again later.' });
    const body = await bodyOf(request);
    if (!body) return json(400, { message: 'Invalid request body.' });
    const name = safeText(body.name, 100);
    const phone = safeText(body.phone, 30);
    const email = safeText(body.email, 254);
    const message = safeText(body.message, 5000);
    if (!name || !validPhone(phone) || !message) return json(400, { message: 'Enter your name, a valid Nigerian phone number and a message.' });
    if (email && !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) return json(400, { message: 'Please enter a valid email address.' });
    const id = crypto.randomUUID();
    await writeRecord(`contact/${id}.json`, { id, name, phone, email, message, createdAt: new Date().toISOString() });
    return json(201, { message: 'Inquiry received.' });
  } catch (error) {
    console.error('[contact] Request failed:', error);
    return json(500, { message: 'The contact service is temporarily unavailable.' });
  }
}
