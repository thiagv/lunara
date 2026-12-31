# Lunara Supabase setup

The Stride project URL is already in `.env.example`. The current running server remains on SQLite until cloud setup is complete.

1. In the [Stride Supabase SQL editor](https://supabase.com/dashboard/project/zwndyurebhrdrcvvmzzv/sql), create the workspace table using `supabase-table.sql`. Review any dashboard warnings before completing the operation.
2. Copy `.env.example` to `.env` in this folder and enter the project's server secret key as `SUPABASE_SECRET_KEY`. Keep the key out of chat and source control.
3. Stop the local server. Run `node migrate-cloud.js` from this folder. The migration refuses to overwrite an existing cloud workspace and retains the local database.
4. Run `node server.js`. Settings will show Supabase when cloud mode is active.

Cloud storage alone does not publish the website. Access from separate locations also requires a hosted app with appropriate member access. The current server is intended for local use.
