import { get, list, put } from '@vercel/blob';
import { createHash, createHmac, randomUUID, timingSafeEqual } from 'node:crypto';

export const json = (status: number, data: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers },
  });

export async function bodyOf(request: Request): Promise<any | null> {
  try { return await request.json(); } catch { return null; }
}

const blobOptions = { access: 'private' as const };

export async function readRecord<T>(pathname: string): Promise<T | null> {
  const result = await get(pathname, { ...blobOptions, useCache: false });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  try { return JSON.parse(await new Response(result.stream).text()) as T; } catch { return null; }
}

export async function writeRecord(pathname: string, value: unknown): Promise<void> {
  await put(pathname, JSON.stringify(value), { ...blobOptions, allowOverwrite: true, contentType: 'application/json' });
}

export async function listRecords<T>(prefix: string): Promise<T[]> {
  const records: T[] = [];
  let cursor: string | undefined;
  do {
    const page = await list({ prefix, limit: 1000, ...(cursor ? { cursor } : {}) });
    const values = await Promise.all(page.blobs.map(blob => readRecord<T>(blob.pathname)));
    for (const value of values) { if (value !== null) records.push(value as T); }
    cursor = page.hasMore ? page.cursor : undefined;
  } while (cursor);
  return records;
}

// Store only a one-way hash of the request address for basic abuse throttling.
export async function withinRateLimit(request: Request, scope: string, limit: number, windowMs: number): Promise<boolean> {
  const address = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip') || 'unknown';
  const fingerprint = createHash('sha256').update(address).digest('hex').slice(0, 32);
  const pathname = `rate/${scope}/${fingerprint}.json`;
  const previous = await readRecord<{ startedAt?: number; count?: number }>(pathname);
  const now = Date.now();
  const active = previous && Number.isFinite(previous.startedAt) && now - Number(previous.startedAt) < windowMs;
  const startedAt = active ? Number(previous!.startedAt) : now;
  const count = active ? Number(previous!.count || 0) : 0;
  if (count >= limit) return false;
  await writeRecord(pathname, { startedAt, count: count + 1 });
  return true;
}

const cookieName = 'lumina_admin';
function sign(value: string): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret) throw new Error('SESSION_SECRET is not configured');
  return createHmac('sha256', secret).update(value).digest('base64url');
}
export function sessionCookie(): string {
  const payload = Buffer.from(JSON.stringify({ exp: Date.now() + 8 * 60 * 60 * 1000, nonce: randomUUID() })).toString('base64url');
  return `${cookieName}=${payload}.${sign(payload)}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=28800`;
}
export function clearSessionCookie(): string {
  return `${cookieName}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}
export function isAdmin(request: Request): boolean {
  try {
    const raw = request.headers.get('cookie') || '';
    const part = raw.split(';').map(x => x.trim()).find(x => x.startsWith(`${cookieName}=`));
    if (!part) return false;
    const token = part.slice(cookieName.length + 1);
    const [payload, signature] = token.split('.');
    if (!payload || !signature) return false;
    const expected = Buffer.from(sign(payload));
    const actual = Buffer.from(signature);
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return false;
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return Number.isFinite(data.exp) && data.exp > Date.now();
  } catch { return false; }
}
export const unauthorized = () => json(401, { message: 'Please sign in to the admin portal.' });
export function validPhone(value: unknown): boolean {
  return typeof value === 'string' && /^(?:0[789][01]\\d{8}|\\+?234[789][01]\\d{8})$/.test(value.replace(/[\\s()-]/g, ''));
}
export function safeText(value: unknown, max: number): string {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
export function lagosToday(): string {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(new Date());
  const part = (type: string) => parts.find(item => item.type === type)?.value || '';
  return `${part('year')}-${part('month')}-${part('day')}`;
}
