# Lumina Power System — Netlify deployment

## Netlify setup

This project is configured for Netlify. Connect the GitHub repository and use:
- Build command: `npm run build`
- Publish directory: `dist`
- Functions directory: `netlify/functions`

The `netlify.toml` file already defines these settings and routes the admin API to Netlify Functions.

## Required environment variables

In Netlify, open **Site configuration → Environment variables** and add:

| Variable | Value |
|---|---|
| `ADMIN_PASSWORD` | A strong password you choose for the admin portal |
| `SESSION_SECRET` | A random secret with at least 32 characters |

These two variables are required for admin login and secure sessions. After saving them, trigger a new deploy.

## Data storage

The admin dashboard uses Netlify Blobs for new booking submissions, contact inquiries, and website click activity. Previous records do not need to be migrated. New activity will appear after deployment.

## Optional booking email alerts

To receive email alerts for new bookings, also add:

| Variable | Value |
|---|---|
| `RESEND_API_KEY` | Your private Resend API key |
| `BOOKING_NOTIFICATION_EMAIL` | `microbekorede@gmail.com` |
| `BOOKING_EMAIL_FROM` | A sender address verified in Resend |

Email alerts are optional and are not required for the admin portal to work. Never put the Resend API key in website code or GitHub.
