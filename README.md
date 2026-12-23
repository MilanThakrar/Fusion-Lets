# Fusion Lets

Fictional UK property website and management platform. Records, messages and money in this app are sample data. It does not send email or move money. When `DATABASE_URL` is set, the app uses that Postgres database. Otherwise it uses a local database that is not kept on the hosted server.

## Run

```bash
npm install
npm test
npm run dev
```

The site listens on [http://127.0.0.1:43148](http://127.0.0.1:43148).

`npm run build` then `npm start` serves the production build on the same address.

## Fictional accounts

Sign-in passwords and the staff authenticator secret are not in this repository. When the hosted environment sets `FUSION_ACCOUNT_PASSWORD`, every account receives that password on the next start. The staff authenticator secret is applied only to staff accounts that do not already have one. Until those values are set, these accounts exist but cannot sign in.

| Person | Role | Email |
| --- | --- | --- |
| Avery Cole | Administrator | avery.cole@fusionlets.example |
| Maya Patel | Property manager, Cedar and Elm | maya.patel@fusionlets.example |
| Theo Marsh | Property manager, Willow and Maple | theo.marsh@fusionlets.example |
| Priya Nair | Compliance | priya.nair@fusionlets.example |
| Owen Brooks | Billing maker | owen.brooks@fusionlets.example |
| Helen Cho | Billing and finance approver | helen.cho@fusionlets.example |
| Rory Adebayo | Management | rory.adebayo@fusionlets.example |
| Amira Shah | Landlord, Cedar and Willow | amira.shah@fusionlets.example |
| Daniel Reed | Landlord, Elm | daniel.reed@fusionlets.example |
| Nina Walsh | Landlord, Maple | nina.walsh@fusionlets.example |
| Jordan Ellis | Occupier, Cedar | jordan.ellis@fusionlets.example |
| Alex Hill | Occupier, Willow | alex.hill@fusionlets.example |
| Casey Lee | Occupier, Elm | casey.lee@fusionlets.example |
| Sam Former | Former occupier, Cedar | sam.former@fusionlets.example |

Sam Green is a prospect with no properties. The seeded enquiry id is `seed-sam-green`.

Staff sign in at `/admin`. That address is not linked from the public site. Landlord and occupier sign-in are linked from the public header.

The business date used by the work queue and December billing fixture is Thursday 17 December 2026, Europe/London.

## Data

PostgreSQL runs in-process with PGlite. The first request applies `migrations/001_schema.sql` and `migrations/002_rls.sql`, then seeds fictional homes. Files live under `.data/`, which is gitignored.

Phase 7 staging notes are in `docs/staging-release.md`. This app is not deployed.
