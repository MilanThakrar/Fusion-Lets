# Phase 7 — staging notes only

No production release is included. Do not import live records, send real messages, or move money.

## Dry run

A dry-run import has not been started. There is no production `DATABASE_URL`, object-storage bucket, or mail provider. Local data is the PGlite database and files under `.data/`.

Notifications are written to `notification_outbox` and shown in the staff staging inbox. The outbox does not call an email or SMS provider.

Bank transfers are rejected in the database. The reconciliation screen keeps the transfer control disabled.

## Redirect map

The public routes match the route register in the build brief. A redirect map from any existing Fusion Lets URLs is still to be confirmed before a later staging cut. Until that map exists, do not point a public hostname at this app.

## Rollback

1. Stop the process.
2. Remove `.data/` to drop the local database and stored files.
3. Check out the previous build and start it again.

There is no hosted release to roll back.

## Still open before any later staging cut

- Hosted Postgres is used when `DATABASE_URL` is set. The local stand-in is used only when it is unset.
- `btree_gist` is unavailable in this PostgreSQL build. Overlapping bookings are rejected by a trigger, which is the exclusion equivalent used here.
- Upload checks are magic bytes plus an EICAR signature, not a commercial malware engine.
- The public £500 introduction terms still need legal confirmation. The agent scheme must stay a written commercial fee and must not quote £500.
- Sign-in passwords and the staff authenticator secret are set in the hosted environment. They are not written in this repository.
- Render filenames are UUIDs. They were matched by screen content, not by the route-register filenames.
- Referral, complaint and privacy copy is operational draft text for this build, not signed legal wording.
