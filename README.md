# Lunara

A shared planning dashboard for two people.

## Run locally

Use Node.js 22.13 or newer with built-in SQLite support. From this folder run

```sh
node server.js
```

Open http://127.0.0.1:3000. No package installation is needed.

## Shared data

The server saves workspace data in `stride.sqlite`. On first launch it imports an existing `workspace.json` if present, leaving the original file in place. Both browsers connected to the same server see updates checked every five seconds.

For two devices on the same trusted local network, start with

```sh
HOST=0.0.0.0 node server.js
```

Open the computer's local network address on port 3000 from the second device. The server must remain running. This version has no account sign-in or internet hosting. For use from separate locations, a hosted deployment with appropriate access controls is needed.

## Using the dashboard

Use Settings to change the display names. Add goals to Shared, His or Hers. Set a target, unit, date and status. For savings, use a currency such as INR as the unit and update the amount saved.

Use the plus button in Daily tracker to add habits. Choose Both of us, His or Hers in the Task owner field. Select a habit name to open its monthly calendar, switch members, and review completed and missed days. Select a past or current date to change its check-in. Days before tracking began are untracked. Past days after tracking began without a check-in count as missed.

To back up the database, stop the server and copy `stride.sqlite`.
