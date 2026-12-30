# Verification

## Locally verified

- React production build completed with Vite (a bundle-size warning remains).
- Three Node fixture unit tests passed.
- Five Worker utility tests passed through the Node Vitest config.
- Python source compilation completed.
- A headless local browser loaded the landing page, followed the demo CTA, selected an asset and period, searched the watchlist and rendered a mobile viewport without horizontal overflow or uncaught page errors. External requests were blocked during capture. Screenshots are actual renders of this local preview.

## Limitations

- Worker integration startup failed in the local workerd environment (CPU capability detection / EPIPE). The existing integration test suite is retained; use `npm test` from `apps/worker` on a compatible runtime.
- Supabase, live data feeds, authentication and LLM APIs are not configured or exercised. No live market predictions were evaluated.
- Environment templates contain empty placeholders. Credential-pattern checks are part of development verification and do not replace a comprehensive security audit.
- Cloud deployment routes are not enabled automatically. Do not deploy without reviewing credentials, deployment targets, database schema and row-level security.

