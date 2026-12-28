# Lionhouse

Independent e-commerce platform inspired by modern storefront experiences.

## Stack
- Next.js App Router + TypeScript
- Tailwind CSS
- PostgreSQL + Prisma
- Server-side API routes
- Admin workspace for catalog and order operations

## Local development
1. Install Node.js 20.9+ and PostgreSQL.
2. Copy `.env.example` to `.env` and set `DATABASE_URL` and `ADMIN_EMAIL` / `ADMIN_PASSWORD_HASH`.
3. Install dependencies: `npm install`
4. Generate Prisma client: `npm run db:generate`
5. Apply schema: `npm run db:push`
6. Start: `npm run dev`

## Deployment
Deploy the Next.js application to a Node-compatible host (for example, Vercel) and use a managed PostgreSQL database. GitHub Pages alone cannot host the server-side backend or database.

## Current scope
The first build establishes the storefront, catalog API, cart-ready product model, admin entry point, and database schema. Payment gateway credentials and production deployment configuration must be supplied before enabling online payments.
