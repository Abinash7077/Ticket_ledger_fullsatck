# Ticket Ledger — Single Next.js App

This folds the original frontend and backend into **one Next.js app**:
the React pages live under `app/`, and the API (auth, tickets, AI) now
lives under `app/api/*` as Next.js Route Handlers instead of a separate
Express/FastAPI server. One `npm run dev`, one Vercel project, one deploy.

## Routes

Same endpoints as before, just served from the same origin as the frontend:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/tickets` (query: `status`, `assigned_to`, `module`, `type`, `q`)
- `POST /api/tickets`
- `PATCH /api/tickets/:id`
- `DELETE /api/tickets/:id`
- `POST /api/tickets/:id/clone?clone_type=...`
- `POST /api/ai/ask`

## Local development

```bash
npm install
cp .env.local.example .env.local   # fill in your real values
npm run dev                         # http://localhost:3000
```

You need a reachable MongoDB (Atlas is easiest — see below). The frontend
now calls `/api/...` on the same origin, so there's no separate backend URL
to configure — `NEXT_PUBLIC_API_URL` is gone.

## MongoDB Atlas quick setup

1. Create a free cluster at https://www.mongodb.com/cloud/atlas/register
2. Database Access → create a user + password
3. Network Access → Allow access from anywhere (0.0.0.0/0) for simplicity
4. Database → Connect → Drivers → copy the `mongodb+srv://...` connection string
5. Paste it into `.env.local` as `MONGODB_URI`

If you hit `querySrv ECONNREFUSED` locally (common on Windows/some networks),
it's already handled — `lib/server/db.ts` points Node at Google's public DNS
resolver so the `mongodb+srv://` SRV lookup works regardless of your local
network's DNS setup.

## Deploying to Vercel

1. Push this folder to a Git repo, or run `vercel` from inside it.
2. In the Vercel project's Environment Variables, add:
   - `MONGODB_URI`
   - `MONGODB_DB`
   - `JWT_SECRET`
   - `JWT_EXPIRE_MINUTES`
   - `GEMINI_API_KEY`
3. Deploy. That's it — one project, frontend and API together.

## Important: existing user passwords

Same caveat as the standalone Node backend: passwords are hashed with
Node's `crypto.scrypt`, not the original Python `passlib` (`pbkdf2_sha256`)
format. If you already have real users in MongoDB from the FastAPI version,
either wipe the `users` collection and have people re-register, or ask and
I'll add a fallback verifier for the old format.

## What changed vs. the two-service setup

| Before | Now |
|---|---|
| Next.js frontend + separate Express/FastAPI backend | One Next.js app |
| `NEXT_PUBLIC_API_URL` env var pointing at another deployment | Not needed — same-origin `/api/*` |
| Two Vercel projects to deploy and keep in sync | One Vercel project |
| CORS configuration | Not needed — same origin |

The React components, styling, and all business logic (ticket fields,
status values, search behavior, clone logic, AI prompt) are unchanged.
