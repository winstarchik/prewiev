# GeraMedic Shop

Isolated Next.js App Router commerce application for a future `shop.geramedic.com.ua`
deployment. The repository root remains the legacy static studio site; its URLs and deploy
path are intentionally unchanged.

## Local setup

```bash
cp .env.example .env.local
npm install
npm run prisma:generate
npm run dev
```

Real secrets must never be committed. Without database/auth env, public pages and
`/api/health` work; `/api/auth/*` intentionally returns `503 AUTH_NOT_CONFIGURED`.

## Validation

```bash
npm run prisma:validate
npm run typecheck
npm run lint
npm run test
npm run build
```

The integration suite applies the committed PostgreSQL migration to embedded PGlite. This
is a migration smoke test, not a replacement for a staging PostgreSQL migration/restore drill.

## Security defaults

- strict TypeScript and Zod server env validation;
- Better Auth with database sessions and secure cookies;
- server-only Prisma DAL boundary;
- per-request nonce CSP plus hardening headers;
- same-origin by default (no wildcard CORS);
- mock/sandbox-only payment configuration;
- RBAC permission map with owner-only payment/role administration;
- append-only order item, inventory movement, product revision and audit tables.

See the repository-level `AUDIT.md`, `MIGRATION.md`, `ROLLBACK.md` and
`MISSING_DATA.md` before enabling any external integration.
