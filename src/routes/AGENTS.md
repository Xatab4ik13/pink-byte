# src/routes

- Hero images get their preload from React through fetchPriority="high" on the img; never add a second preload link in head(), it duplicates the request.
- Service cost cards share pb-cost-price and pb-cost-title (src/styles.css) and min-w-0 grid cells, so the price stays on one line inside the card padding on narrow phones; service-cost-card.test.tsx guards the sizing.
