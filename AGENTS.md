<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Home page sections live in src/components/pinkbyte/ and are composed in src/routes/index.tsx; shared logo, buttons and reveal helpers are in primitives.tsx — keeps sections reusable for future pages.
- StudioSections owns the process, cost and FAQ sections before Contact; supplied images are compressed WebP CDN pointers, the cost illustration uses picture sources for mobile/desktop, and FAQ state is local, keeping presentation lightweight without backend dependencies.
- Service content lives in a browser-safe data module with the owner's compressed renders. Animate only motion wrappers with transform and opacity, keep idle devices on their own layers at opacity 0 (no display toggling), and finish a transition before taking the latest requested tab; static placement and shadows stay outside the animated transforms.
- Blog is a separate content route at /blog that reuses Header and Footer; shared navigation uses root-qualified home anchors so sections remain reachable from other pages.
- Service navigation uses a shared browser-safe link list with optimized CDN image pointers; unfinished services reuse ServicePlaceholder on separate routes so navigation never leads to missing pages.
- Corporate service content and offer rules live in a browser-safe data module with focused offer tests; its standalone route reuses the existing header, contact block, FAQ motion and brief opener to keep navigation and interactions consistent.
- Service pages share the pb-service-title typography and the shop illustration sizing; corporate cost items derive from CORPORATE_INCLUDED so the offer and its presentation remain consistent.
- Navigation highlighting derives from the router pathname/hash, never a default selected item; all internal header, footer and service links use TanStack Link and intent preloading to avoid full document reloads.
- Project discussion uses the root BriefProvider and a deterministic quiz; brief-quiz-model.ts owns options, conditional validation and answer summaries so the dialog never calls an AI service.
- Keep BriefContext and its consumer hook in a separate non-component module so refreshing the dialog does not recreate the context used by mounted navigation buttons.
- Lazy-load the persistent brief dialog after first paint or on demand to keep studio pages lightweight.
- Restore route scroll positions instantly while retaining smooth in-page anchors; this avoids animating through the destination page on navigation or browser history.
- Keep the brief opener stable and quiz state inside the persistent dialog to preserve answers across closing and reopening.
- Project slides use a mounted horizontal rail with boundary clones, eager async-decoded images and transform-only movement; reset boundary clones without transition and retain only the latest pending direction to avoid click backlogs. Keep the rail outside Reveal transforms and images uncropped.
- Hero eye animation uses a clean visor baked into the original alpha-preserving robot base and emissive-only RGBA eye crops; a shared gaze wrapper translates both eyes while child layers blink, so neither old eyes nor visor texture can leave moving shadows. Preserve chrome pixels and silhouette outside the visor.
- Brief robot uses a dedicated edited sitting render, separate from home assets, with its seat line aligned to the modal bottom; a CSS mouth layer animates briefly per question without moving the body.
- Quiz shows one scrollable question with a separate navigation footer; changing product clears only its dependent task answer to avoid stale options.
- Mobile brief geometry follows VisualViewport resize/scroll directly through dialog CSS variables, while desktop retains its centered modal; this keeps the composer above software keyboards without rerendering the transcript. Mobile inputs use at least 16px text and focus only on user interaction to prevent iOS zoom and unsolicited keyboard opening.
- Quiz completion reuses the existing validated contact submission with an answer summary in the brief field; keep consent and optional phone, without AI-generated TЗ or download promises.
- Keep mobile-only controls hidden with a max-width media query instead of relying on a Tailwind lg:hidden utility alone: rules written outside @layer in src/styles.css win over Tailwind utilities, so a custom display value silently re-shows the element on desktop.
- Blog articles live in a browser-safe editorial data module with stable slugs and explicit publication dates; /blog provides search and category filtering, and the un-nested /blog/$slug loader rejects unknown records and supplies per-article head metadata and BlogPosting JSON-LD, keeping list and article rendering independent.
- The site is deployed by building directly on the production server: git pull, bun install, NITRO_PRESET=node-server bun run build, then restart the pinkbyte systemd unit (nginx proxies 127.0.0.1:3000, certbot handles HTTPS). GitHub Actions is not used; the npm registry is reachable from the current server, so no CI build step or deploy key is needed.
- Every src/assets .asset.json pointer must have an identical byte-for-byte file under public/__l5e/assets-v1/ for the self-hosted server; asset-mirror.test.ts blocks missing or stale mirrors.

- Portfolio case pages are standalone portfolio_.<slug>.tsx routes reusing Header, Contact and Footer, with assets in src/assets/<slug>/ and an entry in the portfolio WORKS list plus sitemap; case metrics come only from the owner.
- GorTrans opens with full-width title, description, facts and metrics; transparent phone renders belong only to the sections below, right of text with a shared width cap and no frames or backgrounds, preserving the case-page hierarchy.
- Portfolio category labels and matching live in portfolio-categories.ts; cards support multiple categories and filters use URL search state so shared links preserve the selection.
- About-page team content stays in o-kompanii.tsx with optimized portrait pointers and explicit image dimensions; this keeps the static section lightweight and prevents layout shifts.

- Mobile quiz reserves a dedicated bottom strip for the fully visible seated robot and navigation; scope its geometry to pb-quiz-dialog under mobile media queries so desktop remains unchanged.
- use-brief-viewport marks the dialog with data-keyboard when the visible height drops; mobile styles then hide the robot strip and dark header and the hook scrolls the focused field inside its own scroll area, so typing stays visible without React updates.

- Site requests are emailed to the managers after the row is saved, through the studio mailbox over SMTP (SMTP_USER, SMTP_PASS on the server, nodemailer loaded lazily in request-mail.server.ts); a mail failure is logged and never fails the submission; letter markup is in request-email.ts.
- Contact form files travel as multipart FormData to the server function and go out only as mail attachments (limits in contact-request-model.ts, resend without files if the mail server rejects them); they are not stored, so nginx client_max_body_size on the server must exceed the total limit.
- Quiz single-choice steps advance on tap; needsQuizNext decides when «Далее» is shown (several options or typed text), keeping the rule in the model.

- CRM data, staff sign-in and documents live on the owner's own server (PostgreSQL, files on disk), never in Lovable Cloud: the owner rejected storing data at Lovable. Rules are in src/lib/crm/AGENTS.md; site forms write contact_requests and brief_submissions, whose triggers create crm_leads.
- The site still stores utm_source as a channel on both form tables (lead-channel.ts), but the CRM does not show or filter by it: the owner treats every request as coming from the site, and the dashboard groups deals by entry point (requests, tenders, cold base, manual).
- Stale-chunk reloads live only in src/lib/chunk-recovery.ts, keeping reload rules in one place.
- Images use pic() from src/lib/responsive.ts; copies are built by scripts/responsive-images.py (rules in src/lib/AGENTS.md). Initially hidden pictures render without src, so they are neither preloaded nor fetched.
- Hero images get their preload from React through fetchPriority="high" on the img; never add a second preload link in head(), it duplicates the request.
- Service cost cards share pb-cost-price and pb-cost-title (src/styles.css) and min-w-0 grid cells, so the price stays on one line inside the card padding on narrow phones; service-cost-card.test.tsx guards the sizing.
