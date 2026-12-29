# Dear Cristiano

Independent fan tribute built with Next.js App Router and Node 24. The workspace is the source of truth. The Vercel preview is a file upload, with no automatic Git deployments. Supabase variables are configured for Preview and Production. The domain and production deployment are still pending.

## Run locally

Run `npm ci`, then `npm run dev` on port 3000. Local mode creates a SQLite database and private media under .data or the LOCAL_DATA_DIR override. It starts empty. Use `npm run build` for the optimized build and `npm start` to serve it. Keep .env.local, .data and scratch private. The supplied workspace has a random ADMIN_SECRET. On a clean checkout, generate a unique one with `openssl rand -hex 32` and store it in .env.local.

For a disposable local database only, run `npm test` with the local server running. The installed ffmpeg-static package provides FFmpeg on supported platforms. It posts a letter with a photo, moderates it, checks duplicate signatures and the capsule embargo, validates video and deletes the test account. Never run it against a live service. No seed contributions are bundled.

For the full local release check, use a new empty directory under scratch as LOCAL_DATA_DIR in both the server and test shells. Leave TRIBUTE_EDGE and DATABASE_URL unset. Run `npm run build`, then `npm start` and run `npm run verify` from the test shell. The browser tests need Chromium at /usr/bin/chromium or CHROMIUM_PATH. See [Launch checks](LAUNCH.md) for hosted environments.

## Where were you?

Open [the ticket desk](/#tickets) on the homepage. Seven souvenir tickets use match dates shared with The Legacy and the letter form. The hash `#match-2016-07-10` opens the Euro final. The browser draws a 1680 × 860 PNG, including the supporter’s optional note. The note stays in memory and resets when the visitor leaves. The URL and letter form carry only the event date. Match entries live in app/matches.ts.

## Road to 1,000

The homepage links to `/#goals`. While the tab is visible it checks `/api/goals` every minute. The route caches the verified [ESPN tracker](https://www.espn.com/soccer/story/_/id/46751020/cristiano-ronaldo-goal-tracker-road-1000-career-goals) tally for 60 seconds and shares responses through the CDN. Publication and caching can delay updates. The displayed date is the article revision date in UTC.

The parser checks the labelled career total against the latest goal heading. An unavailable or inconsistent source leaves the last verified value in place, with a dated snapshot in `app/goals-data.ts` for cold starts. Review the parser if ESPN changes its layout, particularly at the milestone. Update the snapshot only after checking the source. Confirm data reuse rights or replace the source with a licensed feed before public launch.

Run `node tests/goals.cjs` against a local server with Chromium installed. The test simulates the milestone and source outage in the browser, without changing the public total.

## Review

Open /admin. Local and protected preview environments can use ADMIN_SECRET when no staff IDs are configured. Rotate the preview key after handover. Production Vercel deployments require a Supabase email/password session with verified TOTP at assurance level aal2. Set MODERATOR_IDS and PUBLISHER_IDS as comma-separated Supabase user UUIDs. Publishers can also moderate. The server checks the account and role on every privileged request. Successful actions emit structured server logs without message bodies or tokens. The console includes moderation filters, report counts, fan suspension and reinstatement, and totals. Rejecting removes a post from public views. Suspensions hide the fan's contributions. Verify the actual retirement announcement manually before releasing the capsule. The release form accepts a cristianoronaldo.com or fpf.pt HTTPS link and requires confirmation. Release publishes approved entries and closes intake. This action is irreversible through the UI.

## Data and privacy

The staging deployment uses Supabase project oaoarlbnhnealbqlpaqk in Mumbai. Migration 001_tribute.sql is already applied. RLS is enabled with no browser grants. The tribute Edge Function authenticates the server using a random key digest and accepts only parameterized statements from allowed.json. Keep that file synchronized with route.ts. The function uses Supabase's internal Postgres connection and private bucket credentials. JWT validation at the function gateway is off because the function validates its own secret. Preview and Production use TRIBUTE_EDGE (function URL), TRIBUTE_KEY (secret matching the digest), NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Both target the same project. ADMIN_SECRET is scoped to Preview. The build derives NEXT_PUBLIC_DIRECT_AUTH from the presence of DATABASE_URL so configuring the public values alone preserves cookie-based passports. Rebuild after configuration changes. To rotate the function secret, generate 32 random bytes as hex, update the SHA-256 digest of the hex string in index.ts, deploy the function, update the Vercel variable and redeploy.

Local and staging accounts use a random HttpOnly, SameSite cookie. Supporters can download an encrypted recovery file from Fan Passport before losing browser storage. Anyone holding it has full access for one year. Store it like a password. Erasing the passport invalidates the file. A production edge deployment requires PASSPORT_SECRET. Rotation invalidates all previous downloads. Local and preview builds can derive a domain-separated key from TRIBUTE_KEY or ADMIN_SECRET. Direct Supabase Auth uses its own sessions and does not offer file recovery. Public rows exclude owner IDs. Signed media links expire after two minutes. Public counts refresh every 20 seconds and exclude suspended, sealed, unapproved and deleted submissions. Photos attached to letters count toward photos and letters but only once in total. The globe uses self-reported country centroids. The birth date stays in the browser.

For the alternative direct Supabase adapter, provision a separate environment, apply the migration, enable anonymous Auth, and configure DATABASE_URL (TLS session or transaction pooler), NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SERVICE_ROLE_KEY, and ADMIN_SECRET. Omit TRIBUTE_EDGE and TRIBUTE_KEY. This adapter uses Supabase Auth tokens and Supabase Storage. Test with the intended project before launch. Changing auth modes does not migrate browser identities.

## Before public launch

- Obtain licensed hero photography and clearance for branding and likeness. The cover is generated art. The homepage audio comes from a supplied video. Confirm audio clearance before public release. Check historical copy against match reports before final publication. Real Madrid credits Ronaldo with 451 goals in 438 games. Other sources attribute a disputed strike differently.
- Provision named staff, verify both roles and retain access logs. Confirm abuse escalation, bot controls, legal review, age and parental consent policies, retention rules, a support contact and a lost-device deletion process.
- Verify media on the intended host. FFmpeg decodes and re-encodes H.264 clips with optional AAC, discards input metadata and removes temporary files. Sharp decodes and re-encodes photographs. Keep both patched and review the need for isolated scanning at scale.
- Load test and monitor. Move large galleries to tiled delivery and virtualized navigation, cache aggregated counts and move high-volume media to a dedicated processing pipeline. Current gallery batches are 100 contributions, and name search is limited to loaded batches. Position lookup searches all pages. The jersey preserves permanent position numbers. Signature placement reflows within each displayed group.
- Translate the remaining pages. English, Portuguese and Spanish currently cover the opening screen, primary navigation, ticket prompts and goal tracker. Test assistive technology and slower devices before release.
- Verify backups, restore procedures, security headers, rate limits, privacy documentation and paid-service limits. Configure a production domain only after launch review.

World geography uses Natural Earth via world-atlas, ISO country codes and gavinr/world-countries-centroids. Fonts are self-hosted through Fontsource. Career links are in app/cards.tsx.

## The Legacy

The /legacy route has seven illustrated chapters. The chapter highlights reference dates in app/legacy/events.ts. The same events supply the full timeline, the letter form and My Ronaldo Era. Keep the dates unique, in ascending ISO order, with the zero-based chapter index as the fourth field. The art files early.webp and late.webp each contain four scenes in reading order. The opening cup.webp and chapter scenes are generated illustrations.

Run `node tests/legacy.cjs` with the local app running. Set CHROMIUM_PATH for Chromium installations outside /usr/bin/chromium. BASE defaults to http://localhost:3000. The test checks audio continuity, chapter selection, filters, age calculations, the prefilled letter and a story download on phone and desktop widths. It submits no fan data.


## Fan experiences

The homepage links to /letters, /fan-earth, /legacy, /infinite-seven, /my-ronaldo-era, /seven-seconds, /global-jersey, /final-letter and /fan-passport. /statistics shows published counts and /privacy explains data use and credits. /write accepts a #write-YYYY-MM-DD link from the career archive. /letters/[id] displays an approved public letter. The old /#admin and /#era shortcuts still redirect.

Manage the order and text of the experiences in app/destinations.ts. The WebP covers in public/tribute are AI-generated illustrations arranged in two 2×2 sheets. They are independent of the live collections and never contribute to their counts.

Run `node tests/experiences.cjs` after `npm test` on a disposable local installation. The browser test uses the seven-second fixture produced by the API test. It creates a temporary contributor, approves a letter, checks discovery, submits the other four types, and erases the test passport.

## Discovering and saving memories

The homepage shows up to seven recent public contributions. A letter keeps its /letters/[id] link. Other public contributions use /memories/[id]. Both readers use the existing moderated endpoint. A removed or unpublished contribution becomes unavailable even when the visitor saved a link. Fan Earth accepts a two-letter country code, for example /fan-earth?country=PT#collection. Type filters use the same queries as the original collections.

Fan Passport includes a browser-local reading list of up to 40 public contribution IDs and shortcuts to saved drafts. The two editors can each save one text-only draft on explicit request. Browser storage does not include selected files, names from identity fields or dates of birth. Text in a draft is accessible to anyone using the browser profile. Submitting the exact saved text removes that draft. Erasing a passport clears its local bookmarks and drafts on that origin.

My Ronaldo Era previews a 1080 × 1920 PNG with up to seven chosen moments. The browser renders the export using the bundled cover illustration and career archive. Run `node tests/personal.cjs` for draft and Story tests against a running local build. The existing experiences test also verifies bookmarks, moderation, removal, country filters and sharing.


## The Infinite Seven and The Global Jersey

The live collection uses the same approved wall and data controls as Fan Earth. Live photos use 192px WebP thumbnails behind the public visibility check. Opening a photo loads the original contribution. A viewer keeps a group of 100 on screen, with position cursors for older and newer groups. Typing a numeric position searches across groups. The spotlight shuffles the displayed group every second and continues to the next group when available. Playback pauses outside the viewport and starts paused for reduced motion.

The gallery always opens in Live collection, including when empty. The labelled Crowd preview is opt-in. Preview sizes of 100, 1,000 and 10,000 are client-side illustrations rendered on a canvas. They reuse 64 generated portraits or fictional names and are excluded from public statistics. The generated shirt is a clean background shared by the two modes.

Run `node tests/gallery.cjs` with a local server. The test intercepts API responses in a fresh browser, including a simulated total of 1,000,001 for pagination. No simulated fans are sent to the database. This is a browser test and does not measure backend load capacity.

## Postcards in Light

The four films at `/postcards` are 10-second silent H.264 renders. The browser plays one at a time. Fans can select a frame and export a 1080 × 1620 PNG. Notes live in component state for the current visit. The link to the letter form carries the historical event date only. A WebP cover remains usable when a film cannot play. Reduced motion and data saving suppress automatic playback.

The artwork in `public/postcards/` is adapted from the supplied `paris_new_year.py`, `flower_eye.py`, `infinite_lily.py` and `flower_heart.py` under [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/). No creator name is given in the source files. The Paris fireworks spell “Obrigado” for Portugal’s 2016 victory. Keep the credits and noncommercial restriction with these assets. The deployed application needs no Python, compiler or graphics server.

Run `node tests/postcards.cjs` against a running local server, optionally setting `BASE` and `CHROMIUM_PATH`.
