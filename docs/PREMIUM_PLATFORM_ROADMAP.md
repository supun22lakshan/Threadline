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

## Implemented in this feature branch
- Expanded apparel categories: Oversized Tees, Hoodies & Sweatshirts, Casual Shirts, Activewear, Streetwear Sets, plus the legacy categories.
- Product metadata for color swatches, variant SKUs, per-color/per-size stock, multi-angle image gallery, material, fit, new arrivals, customization availability, and tags.
- Server-side product validation for unique SKUs, color mappings, and aggregate variant stock.
- Catalog category, size, color, price range, new/featured, and customizable filters.
- Product detail pages with multi-view gallery and color/size variant selection.
- Admin product form for expanded categories and JSON-managed color/variant/gallery metadata.
- Additional seeded apparel catalogue entries with local SVG product artwork.
- Custom Wear Studio with color, size, front/back placement, notes, and artwork preview.
- Private authenticated customer artwork upload/retrieval. PNG/JPEG/WebP only, max 700 KB, file signature validation, ownership checks, and no public asset URLs.
- Cart metadata preserves variant SKU and custom configuration; custom artwork fee is itemized.
- Order schema supports customization snapshots, artwork asset references, pricing breakdown, loyalty tier/points, and custom fulfillment stages.
- Shared server-side price engine with rounding, customization fee, quantity, and discount validation.
- Authenticated checkout quote endpoint recalculates prices, validates exact variant stock, checks artwork ownership, and applies the member tier discount.
- Loyalty Club page with member card, points, tier, progress, perks, and transaction history.
- Loyalty account and unique-key transaction ledger models.
- Idempotent points award/refund reversal service for integration with a completed-order/refund lifecycle.
- AI Try-On page with photo validation, consent, before/after provider response handling, reset, and a clearly labelled demo simulation fallback.
- Optional generic HTTPS provider adapter. Set `TRYON_PROVIDER_URL` and `TRYON_API_KEY` to a provider that implements the documented JSON contract.
- Local SVG fallback and category-specific product artwork so new demo products do not depend on external image hosts.

## Initial loyalty policy
- Bronze: 2% discount
- Silver: 5% discount after 5 completed orders
- Gold: 8% discount after 15 completed orders

Points are calculated at 1 point per LKR 100 of eligible completed-order value. The ledger service is idempotent and designed to be called only after the order lifecycle confirms completion. Refund reversal must be called only after a full refund is confirmed.

## Important remaining work before production release
- Wire the loyalty award/reversal service into a trusted order completion/refund workflow. The current checkout intentionally does not create orders because payment processing is disabled.
- Configure and verify a real AI provider if genuine virtual try-on output is required. Without provider credentials the page uses demo simulation only.
- Configure secure payment processing and verify merchant callbacks before enabling real checkout.
- Perform manual browser testing for custom artwork upload, cart persistence, stock conflict handling, mobile layouts, and AI provider failure states.
- Run the seed workflow on the deployed backend after this branch is merged to add the new demo apparel records.
- Review artwork retention/deletion requirements before accepting real customer orders at scale.

## Deployment notes
- No new mandatory environment variables were introduced.
- Optional AI provider variables: `TRYON_PROVIDER_URL`, `TRYON_API_KEY`.
- Customer artwork is stored in MongoDB as a private, authenticated asset, limited to 700 KB per image.
- Existing payment route remains disabled (HTTP 503).
