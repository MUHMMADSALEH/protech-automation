# Architecture

## Deployment shape

The first release is a small Cloudflare-native application:

- **Pages static assets**: browser dashboard in `dashboard/`.
- **Worker API**: TypeScript API in `worker/src/index.ts`.
- **D1**: durable records for topics, content packages, approvals, and audit events.
- **Scheduled Worker**: later milestone for weekly topic/research preparation; it must not publish content automatically.

The dashboard calls only same-origin `/api/*` routes. The Worker serves API requests and falls back to static assets for the dashboard.

## Trust boundaries

- The browser is untrusted. Validate all request bodies and state transitions in the Worker.
- A package can move to `approved` only through an explicit approval action.
- Any edit to an approved package must reset it to `draft` and clear its approval metadata.
- Publishing integrations are not part of the initial release.
- Keep credentials in Cloudflare secret bindings. Never expose provider credentials to the browser or commit them.

## Initial API

- `GET /api/health` — health and service version.
- `GET /api/packages` — list recent content packages.
- `POST /api/packages` — create a draft package.
- `POST /api/packages/:id/approve` — approve a draft package.

The API is intentionally small until authentication is implemented. Do not expose this prototype publicly with write routes enabled before an owner-authentication mechanism is added.

## Data model

See `worker/schema.sql`. D1 stores the package payload as JSON alongside indexed workflow fields. Audit events record creation and approval actions.

## Deployment prerequisites

1. Create a Cloudflare D1 database.
2. Set its database ID in `worker/wrangler.toml`.
3. Apply `worker/schema.sql` to the database.
4. Deploy the Worker and bind the dashboard assets.
5. Configure a protected preview or access policy before enabling write actions on a public URL.

Cloudflare product limits and commands can change; verify current account limits before deployment.
