# Sender sync

- Send only rows with explicit `marketing_consent = true` to Sender group `bmPOy3`; never send false or null consent.
- Keep the shared signup-flow invocation fire-and-forget so it never blocks or exposes errors; never log subscriber emails, names, API tokens, or upstream response bodies.
- Set `sender_synced_at` only after Sender accepts the subscriber or existing-subscriber group add; run backfill only with service-role authorization and owner approval.
