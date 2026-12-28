import { bodyOf, clearSessionCookie, isAdmin, json, sessionCookie } from '../_shared';

export async function GET(request: Request) {
  return json(200, { authenticated: isAdmin(request) });
}
export async function DELETE() {
  return json(200, { authenticated: false }, { 'Set-Cookie': clearSessionCookie() });
}
export async function POST(request: Request) {
  const password = process.env.ADMIN_PASSWORD;
  if (!password || !process.env.SESSION_SECRET) return json(503, { message: 'Admin login is not configured yet. Add ADMIN_PASSWORD and SESSION_SECRET to Vercel environment variables.' });
  const body = await bodyOf(request);
  if (!body || typeof body.password !== 'string' || body.password.length > 200 || body.password !== password) {
    return json(401, { message: 'Incorrect admin password.' });
  }
  return json(200, { authenticated: true }, { 'Set-Cookie': sessionCookie() });
}
