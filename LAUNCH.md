# Dear Cristiano release checklist

A working preview exercises the interface. It does not prove that the production identity, data, legal and capacity requirements are met.

## 1. Isolate real contributions

- Use a different Supabase project for production. Existing preview deployments with the earlier shared moderator key must never have access to production data. Keep the staging project available until its existing contributors and any migration needs are accounted for.
- In a clean project apply `supabase/migrations/001_tribute.sql` once. Check all five application tables for row level security, no browser grants and no public policies. Check that the tributes storage bucket is private.
- Deploy the tribute function with its matching allowed.json and a fresh key digest. Its custom key validation is required when gateway JWT validation is off. Scope TRIBUTE_EDGE and TRIBUTE_KEY to this project only. Configure NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY for the same project. Do not mix this adapter with DATABASE_URL.
- Use a distinct Vercel sensitive PASSPORT_SECRET for production. Changing it invalidates previous recovery downloads. The database and browser cookie remain valid. Keep the preview recovery key separate.
- Check access to a staging backup and rehearse restoration on an isolated system. Confirm retention and deletion rules for media, reports, logs, signed URLs and backups.

## 2. Set up staff

1. Create named, confirmed Supabase Auth accounts under operator control. Enable authenticator app MFA. Use individual accounts and keep recovery procedures with the owner.
2. Set MODERATOR_IDS and PUBLISHER_IDS to the intended Supabase user UUIDs in Vercel, separated by commas. Either role can moderate. Only a publisher can release the capsule. Leave ADMIN_SECRET out of production.
3. Build with the production environment. The Vercel environment must identify itself as production. For self-hosting set VERCEL_ENV=production explicitly. On first sign-in at /admin, pair an authenticator and enter its code. Staff credentials stay in page memory. Sign in again when the token expires.
4. Test both roles in an isolated environment with role IDs configured. Verify the moderator cannot publish, anonymous visitors cannot access private media, and the publisher can see the confirmation form. Do not submit a release during a smoke test. Send structured moderation logs to the operator’s restricted log sink.

## 3. Validate and publish

- Run the local checks described in README. Test the real staging storage and Auth configuration with controlled accounts. Upload one photo and one seven-second H.264 clip with AAC. Review, approve, report, hide and delete. Confirm thumbnails and signed links respect visibility and expire.
- Verify the goal data license, audio and likeness permissions, noncommercial postcard terms, public privacy contact and moderation coverage before accepting public submissions. The illustrations are generated. The service is unaffiliated.
- Exercise mobile Safari, low-bandwidth Android and assistive technology. Establish request, concurrency and budget limits using a staging load test. The browser fixtures simulate large collections and are not a server load test.
- Check the intended Git revision and build with production variables. Never promote a preview artifact containing preview environment variables or noindex instructions. Only publish after release approval. Check DNS and TLS on dearcristiano.com, plus /robots.txt, /sitemap.xml, /api?mode=stats and /api/goals. Verify that /admin requests MFA.
- Monitor 5xx and 429 rates, upload latency, failed transcoding, moderation backlog, goal-source freshness and database usage. For a regression restore the last known good production deployment with compatible configuration. Never point public traffic at the review database. Database restores and capsule release require separate operator decisions.
