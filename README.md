# Lumina Power System website

This is the Vite + React + TypeScript website for Lumina Power System, deployed on Vercel.

## Vercel deployment
- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- API functions: `api/`
- Routing: `vercel.json`

## Required Vercel setup
1. Create a **Private Vercel Blob** store from the project's Storage tab.
2. Connect the Blob store to this project for Production and Preview.
3. Add `ADMIN_PASSWORD` and `SESSION_SECRET` in Project Settings → Environment Variables.
4. Add `RESEND_API_KEY`, `BOOKING_NOTIFICATION_EMAIL` and `BOOKING_EMAIL_FROM` to enable booking email alerts.
5. Redeploy after changing storage or environment variables.

The private Blob store holds booking requests, contact enquiries, click activity and request-rate records. Never expose storage tokens or API secrets in browser code or GitHub.

## Local preview
Run `npm install`, then `npm run dev`. To test the production build, run `npm run build`.

## Data migration
The new Vercel Blob store does not automatically contain records from the previous Netlify Blobs store. Export and import any historic bookings or enquiries you still need before closing the old service.
