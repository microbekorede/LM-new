import { bodyOf, isAdmin, json, readRecord, safeText, unauthorized, writeRecord } from '../_shared';

export async function PATCH(request: Request) {
  try {
    if (!isAdmin(request)) return unauthorized();
    const id = decodeURIComponent(new URL(request.url).pathname.split('/').pop() || '').trim();
    if (!/^LPS-[A-F0-9]{8}$/.test(id)) return json(400, { message: 'Invalid booking reference.' });
    const pathname = `booking/${id}.json`;
    const booking: any = await readRecord(pathname);
    if (!booking) return json(404, { message: 'Booking not found.' });
    const body = await bodyOf(request);
    if (!body) return json(400, { message: 'Invalid request body.' });
    if (body.status !== undefined) {
      if (!['Pending', 'Confirmed', 'In Progress', 'Completed'].includes(body.status)) return json(400, { message: 'Invalid booking status.' });
      booking.status = body.status;
    }
    if (body.assignedEngineer !== undefined) booking.assignedEngineer = safeText(body.assignedEngineer, 100);
    booking.updatedAt = new Date().toISOString();
    await writeRecord(pathname, booking);
    return json(200, { booking });
  } catch (error) {
    console.error('[booking-item] Request failed:', error);
    return json(500, { message: 'The booking update service is temporarily unavailable.' });
  }
}
