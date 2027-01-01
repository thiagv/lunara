# Lunara

A shared planning dashboard for two people, hosted as a static site on GitHub Pages with Supabase storage and TMDB movie data.

## Hosted site

GitHub Pages deploys the `public/` folder from `.github/workflows/pages.yml` on every push to `main`.

`public/config.js` contains browser-side keys: the Supabase publishable/anon key and a read-only TMDB token. Both are visible to visitors by design. The Supabase service secret key is never included in the site; it is only used by the optional local Node server.

## Supabase setup

Run `supabase-rls.sql` in the Supabase SQL editor for the project in `public/config.js`. It enables row level security on `stride_workspaces` so the `anon` role can read, insert and update only the `stride` row (no deletes).

The workspace is stored as JSON in `public.stride_workspaces` (`id = 'stride'`, `data jsonb`, `revision bigint`). Updates use optimistic concurrency on `revision`.

## Run locally

The static site can be served from this folder with any static file server, for example:

```sh
python3 -m http.server 3000 --directory public
```

Then open http://127.0.0.1:3000. A local Node server (`server.js`, Node 22.13+ with built-in SQLite) is also kept for offline/SQLite work; it uses `.env` (`STRIDE_STORAGE=supabase` or SQLite fallback) and serves `/api/*` with `SUPABASE_SECRET_KEY` and `TMDB_TOKEN` kept server-side.

## Using the dashboard

Use Settings to change the display names. Add goals to Shared, His or Hers. Set a target, unit, date and status. For savings, use a currency such as INR as the unit and update the amount saved.

Use the plus button in Daily tracker to add habits. Choose Both of us, His or Hers in the Task owner field: shared habits appear only in Shared space, and individual habits appear only on their owner's page. Select a habit name to open its monthly calendar, switch members for shared habits, and review completed and missed days. Select a past or current date to change its check-in. Days before tracking began are untracked. Past days after tracking began without a check-in count as missed.

Movies uses TMDB search to fill in posters and details when logging or watchlisting a film; ratings and reviews are saved to the workspace. The letter opens only when the "A letter for you" button is clicked.
