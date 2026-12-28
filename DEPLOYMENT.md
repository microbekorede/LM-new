# Lumina Power System — Vercel deployment

## Required Vercel setup

1. Open the Lumina project in Vercel.
2. Open **Storage** → **Create Database/Storage** → **Blob**.
3. Choose **Private** access and create the store.
4. Connect the Blob store to this Vercel project for Production and Preview. Vercel should add the Blob connection environment variables automatically.
5. Redeploy after connecting storage.

The backend uses private Vercel Blob storage for bookings, contact messages, click activity and rate-limit records. Do not make this store public.

## Required environment variables

In Vercel, open **Settings → Environment Variables** and add these for Production (and Preview if you test there):

| Variable | Value |
|---|---|
| `ADMIN_PASSWORD` | A strong, unique password for the admin portal |
| `SESSION_SECRET` | A random secret of at least 32 characters |
| `RESEND_API_KEY` | Your private Resend API key |
| `BOOKING_NOTIFICATION_EMAIL` | `microbekorede@gmail.com` |
| `BOOKING_EMAIL_FROM` | A sender address verified in Resend |

Vercel Blob connection variables (such as `BLOB_STORE_ID` and `VERCEL_OIDC_TOKEN`) are managed by Vercel when the store is connected. Never put secrets in frontend code, GitHub, or a public message.

## Data migration note

The new Vercel Blob store starts empty. Existing records in the former Netlify Blobs store are not copied automatically. Keep the old Netlify site and its data available until any records you need have been exported and imported.

## API endpoints

- `/api/admin/session` — admin login/session
- `/api/bookings` — create and list bookings
- `/api/bookings/:id` — update a booking
- `/api/contact` — submit and list customer enquiries
- `/api/track-click` — record and list website click activity

## Email notifications

Booking emails are sent through Resend. Email failure does not cancel a booking that has already been saved.
