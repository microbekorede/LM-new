# Lumina Power System website

This is the Vite + React + TypeScript website for Lumina Power System, configured for Netlify.

## Netlify deployment
- Build command: `npm run build`
- Publish directory: `dist`
- Functions directory: `netlify/functions`
- Routing and API redirects: `netlify.toml`

Connect this GitHub repository to Netlify. The repository's `netlify.toml` already contains the build and routing configuration.

## Required Netlify environment variables
1. Add `ADMIN_PASSWORD` with a strong admin password.
2. Add `SESSION_SECRET` with a random secret of at least 32 characters.
3. Trigger a new deploy after saving the variables.

Optional booking email notifications use `RESEND_API_KEY`, `BOOKING_NOTIFICATION_EMAIL` and `BOOKING_EMAIL_FROM`. They are not required for the admin portal.

Netlify Blobs stores new booking requests, contact enquiries and website click activity. Previous records do not need to be migrated.

## Local preview
Run `npm install`, then `npm run dev`. To test the production build, run `npm run build`.

Never expose passwords, session secrets, or API keys in browser code or GitHub.
