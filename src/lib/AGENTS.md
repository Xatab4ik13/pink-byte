# Responsive images

- Every site image gets its attributes from pic(url, sizes) in responsive.ts; `sizes` is the width the image takes in the layout, and `src` stays last so a client-created image never fetches the original first.
- Smaller WebP copies of asset pointers are built by scripts/responsive-images.py into public/assets/r/<asset id>-<width>.webp and listed in responsive-manifest.json; bundled images keep theirs in src/assets/responsive as <name>-<width>-of-<full width>.webp. responsive-images.test.ts checks the set.
- A changed image gets a new asset id, never new bytes at an old address: the server caches /assets/ for a year.
- Open Graph pictures and the hero eye layers have no copies.

# Consent and legal documents

- Analytics and the stored ad channel run only after the visitor's choice in cookie-consent.ts (one place for the period and the terms version); metrika.ts and lead-channel.ts read permission only through it, so nothing loads, is sent or saved before consent. Every view and goal re-reads it, the newest explicit choice wins with refusal winning ties, and expiry or a change in another tab stops the counter.
- Legal documents are data in legal-docs.ts rendered by LegalPage on /privacy-policy, /cookies and /consent; forms link to them in a new tab and the server writes PERSONAL_CONSENT_VERSION with each request, so the accepted wording can be proved.
