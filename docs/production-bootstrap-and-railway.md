# Production Bootstrap and Railway

## Goal

Production should use Railway Postgres with Prisma, custom JWT auth, and a one-time non-destructive bootstrap command. Supabase is not part of the production data path in this repository.

## Required Environment Variables

Always required:

- `DATABASE_URL`
- `JWT_SECRET`

Required for the first production bootstrap:

- `INITIAL_SUPER_ADMIN_EMAIL`
- `INITIAL_SUPER_ADMIN_PASSWORD`
- `INITIAL_OUTLET_NAME`
- `INITIAL_OUTLET_SLUG`
- `INITIAL_OUTLET_LOGIN_CODE`

Required only for media uploads and Cloudinary-backed image management:

- `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`
- `NEXT_PUBLIC_CLOUDINARY_API_KEY`
- `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`
- `CLOUDINARY_API_SECRET`

Not required for this deployment path:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `DIRECT_URL`

## Scripts

```bash
bun run db:migrate:deploy
bun run db:seed:dev
bun run db:bootstrap:prod
```

- `db:seed:dev` is destructive and meant only for local development.
- `db:bootstrap:prod` is non-destructive and will abort unless the database is bootstrap-safe.

## Railway Setup

1. Create a PostgreSQL service in the same Railway project as the Next.js app.
2. On the app service, reference the database connection string from the Postgres service:

```env
DATABASE_URL=${{Postgres.DATABASE_URL}}
```

3. Set the remaining app variables on the Railway app service.
4. Deploy the app.
5. Run production migrations manually:

```bash
bun run db:migrate:deploy
```

6. Run the one-time production bootstrap manually:

```bash
bun run db:bootstrap:prod
```

7. Sign in as the bootstrap super admin and complete the forced password reset.

## What the Production Bootstrap Creates

- global permissions
- system roles
- one global super admin
- one editable outlet with default settings
- the production menu for that outlet

It does not create:

- demo staff users
- a second outlet
- tables
- expense categories
- any destructive reset

## How to Inspect Production Data

Use one of these options:

- Railway Database View for browsing and editing tables directly in Railway
- a desktop Postgres client such as TablePlus or DBeaver using the Railway Postgres connection details
- `railway run bun run db:studio` after linking the local workspace to the Railway project

Useful Railway docs:

- [Railway Variables](https://docs.railway.com/variables)
- [Railway PostgreSQL](https://docs.railway.com/databases/postgresql)
- [Railway Database View](https://docs.railway.com/databases/database-view)
- [Railway Pre-deploy Command](https://docs.railway.com/deployments/pre-deploy-command)

## Guardrails

`db:bootstrap:prod` will abort if it finds:

- existing tenants
- existing products
- existing users other than the bootstrap super admin email

This is intentional so the bootstrap command stays safe for production launch.
