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
2. Copy `.env.example` to `.env` and set `DATABASE_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and a long random `ADMIN_SESSION_SECRET`.
3. Install dependencies: `npm install`
4. Generate Prisma client: `npm run db:generate`
5. Apply schema: `npm run db:push`
6. Load sample catalog: `npm run db:seed`
7. Start: `npm run dev`

## Deployment
Deploy the Next.js application to a Node-compatible host (for example, Vercel) and use a managed PostgreSQL database. GitHub Pages alone cannot host the server-side backend or database.

## Current scope
The first build includes a responsive storefront, database-backed catalog API, product seeding, cart, Cash on Delivery checkout API, protected admin login, product create/edit/delete, category create/edit/disable/delete, Cloudflare R2 image upload, order listing and order-status updates. bKash/Nagad/card processing, customer accounts, shipping integrations and production deployment configuration remain future work. Product image uploads use Cloudflare R2 and require the R2 environment variables listed in `.env.example`. Create an R2 bucket, create an API token with Object Read & Write access, and connect a public custom domain to the bucket; set that domain as `R2_PUBLIC_URL`. Keep all R2 credentials server-side.

## Admin
Open `/admin/login` and sign in with the values configured in `.env`. Never commit `.env` or expose the admin session secret. The current admin login uses an environment-provided password; use a managed secrets store and add rate limiting before public production launch.
