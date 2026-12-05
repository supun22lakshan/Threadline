# ThreadLine Premium Platform Roadmap

## Existing stack retained
- Angular + TypeScript frontend
- Node.js + Express + TypeScript API
- MongoDB + Mongoose
- Existing JWT authentication
- Vercel frontend and Render API deployment

## Delivery principles
- Preserve existing product records, user accounts, routes, and deployed main branch.
- Build on a feature branch and merge only after CI and review.
- Calculate authoritative prices and enforce inventory on the server.
- Keep payment processing disabled until a merchant integration is configured and verified.
- Never represent a simulated try-on preview as a real AI-generated fitting result.

## Planned modules
1. Apparel catalog, category filters, colors, sizes, variant SKUs, per-variant inventory, and multi-angle image metadata.
2. Product detail and Custom Wear Studio with validated artwork uploads, placement, and immutable order customization snapshots.
3. Shared server-side pricing engine for base price, customization fee, quantity, and loyalty discounts.
4. Loyalty Club with member card, tier progress, immutable points ledger, and idempotent earn/reversal transactions.
5. AI try-on adapter with explicit consent, provider integration, privacy controls, and a clearly labelled demo fallback.
6. Wishlist, saved designs, verified reviews, order tracking, returns, promotions, and restock alerts.
7. Admin inventory, custom-order fulfillment, loyalty, promotion, and analytics workflows.

## Tier policy (initial proposal)
- Bronze: 2% discount
- Silver: 5% discount after 5 completed orders
- Gold: 8% discount after 15 completed orders

Tier rules must be enforced by backend logic. Points are earned only after an order reaches the completed state; refunds/cancellations require a corresponding reversal ledger entry. The current branch introduces the data foundation and read-only membership summary; order lifecycle integration is a later delivery step.

## Current implementation scope
- Backward-compatible product schema extensions for apparel categories, colors, variants, multi-view images, material, fit, new/featured, and customizable flags.
- Server-side product input validation and category/price/customizable/new/featured filters.
- Order schema support for customization snapshots, price breakdown, loyalty tier, points, and custom fulfillment statuses.
- Shared server-side price calculation utility and unit tests.
- Loyalty account and immutable transaction models plus authenticated membership summary endpoint.
- Local SVG fallback artwork for missing product images.

## Not yet production-complete
- Existing product documents are not automatically populated with variant SKUs; legacy size/stock remains supported.
- No custom artwork storage provider is configured yet.
- AI try-on provider is not configured; a demo mode must be implemented separately.
- Points accrual/reversal must be wired to the authoritative order-completion/refund workflow before loyalty discounts are used at checkout.
- Real payment processing remains unavailable.
