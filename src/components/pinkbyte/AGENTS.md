# src/components/pinkbyte

- Landing service offer, cost lists and FAQ live in landing-data.ts and feed the page, its metadata and structured data from one place; the route follows the corporate page layout, and the brief gets its landing scenario through the quiz model presets, so price and answers never diverge between text, search markup and the brief.
- The web application service follows the same pattern in webapp-data.ts; a page that needs its own final button text in the brief sets `submit` on its quiz preset instead of branching in the form.
- Home services live in service-data.ts: each tab's `id` selects its device render and its `page` is both the service link and the brief context (openBrief(event, page)), so reordering tabs never mismatches copy, device and brief; the two device-less directions and the closing offer open the brief the same way, "/" meaning the general brief.
