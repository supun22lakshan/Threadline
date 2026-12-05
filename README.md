# ThreadLine — Premium Apparel & Custom-Wear Platform

ThreadLine is a full-stack apparel storefront built with Angular, Node.js, Express, TypeScript and MongoDB. The premium platform upgrade adds apparel variants, custom garment design, a private artwork workflow, loyalty membership and a consent-gated outfit preview experience.

**Live storefront:** https://threadline-kappa-three.vercel.app  
**Backend health:** https://threadline-api-xc04.onrender.com/api/health  
**Source code:** https://github.com/supun22lakshan/Threadline

> **Launch status:** The existing production storefront remains on `main` until the premium platform pull request is reviewed and merged. Online payment processing and order placement remain disabled. The AI outfit preview uses a clearly labelled simulation unless a compatible external provider is configured.

## Highlights

### Apparel catalogue
- Expanded collections: Oversized Tees, Hoodies & Sweatshirts, Casual Shirts, Activewear, Streetwear Sets, Men, Women and Accessories
- Product detail pages with multi-view gallery metadata
- Color swatches, S/M/L/XL sizing, variant SKUs and per-color/per-size stock
- Category, size, color, price range, new arrival and customizable filters
- Product material, fit notes, tags and featured collection metadata
- Local SVG apparel artwork and fallback assets

### Custom Wear Studio
- Select a garment, color and size
- Upload customer artwork in PNG, JPEG or WebP (maximum 700 KB)
- Choose front/back placement and add fulfillment notes
- Preview artwork placement on a garment mockup
- Authenticated private artwork storage with file signature checks and owner-only access
- Cart lines preserve the selected color, size, artwork reference, placement, notes and customization fee

### AI outfit preview
- Customer photo upload with explicit consent
- Outfit selection, processing state, preview reset and comparison UI
- Optional provider adapter using `TRYON_PROVIDER_URL` and `TRYON_API_KEY`
- Clearly labelled demo simulation when provider credentials are not configured
- Uploaded try-on photos are not permanently stored by ThreadLine

### Loyalty Club
- Dedicated digital membership card and member ID
- Bronze, Silver and Gold tiers with 2%, 5% and 8% proposed discounts
- Points balance, progress, perks and recent activity interface
- Unique-key points ledger and idempotent award/refund service
- Authenticated server-side checkout quote recalculates tier discounts

### Administration and reliability
- Admin product management for categories, colors, variant inventory, gallery images, material, fit and customizability
- Server-side product validation, unique variant SKU checks and aggregate stock consistency
- Server-side quote validation against current database prices and exact variant stock
- Shared pricing engine for base price, artwork fee, quantity, rounding and member discount
- GitHub Actions backend TypeScript build/tests and Angular production build/tests

## Important business rules and limitations
- The server is authoritative for prices and stock; client cart values are only a convenience display.
- Current custom artwork fee is LKR 750 per customized unit and is recalculated by the server quote endpoint.
- Loyalty points are intended to be earned only after an order is completed. The ledger service is idempotent, but it still needs to be connected to a trusted order-completion/refund workflow.
- Checkout currently provides a server-verified quote for signed-in customers but does not create an order.
- Online payment routes remain intentionally unavailable (HTTP 503) until merchant setup and end-to-end verification are complete.
- Real AI try-on requires a compatible HTTPS provider implementing the documented JSON request/response contract. Without it, the UI shows a demo simulation, not an AI fitting result.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | Angular, TypeScript, HTML, CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens, bcrypt |
| Deployment | Vercel, Render |
| CI | GitHub Actions |

## Repository Structure

```text
Threadline/
├── backend/
│   ├── src/controllers/       # API controllers
│   ├── src/models/            # MongoDB models
│   ├── src/routes/            # API routes
│   ├── src/services/          # Pricing, loyalty and try-on adapters
│   ├── src/utils/             # Shared business logic
│   └── src/scripts/           # Product and admin seed scripts
├── frontend/
│   ├── public/assets/         # Local product artwork and fallback assets
│   └── src/app/
│       ├── components/        # Storefront, custom studio, try-on, loyalty and admin UI
│       ├── services/          # API, auth, cart, artwork and quote services
│       ├── core/models/       # Frontend data contracts
│       └── guards/            # Route guards
├── docs/                      # Architecture and implementation notes
├── .github/workflows/         # CI and manual product seeding
├── render.yaml                # Render deployment blueprint
└── README.md
```

## Run Locally

### Requirements
- Node.js 22
- npm
- MongoDB Atlas or a local MongoDB instance

### 1. Backend

```bash
cd backend
npm ci
```

Create a private `.env` file using `.env.example`. Configure at least `MONGODB_URI` and a strong `JWT_SECRET`.

```bash
npm run dev
```

The API starts at `http://localhost:5000`.

### 2. Seed sample products

```bash
npm run seed
```

The seed script inserts missing demo products and synchronizes image URLs without overwriting existing product prices or stock.

### 3. Create an administrator (one time)

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the backend environment, then run:

```bash
npm run seed:admin
```

The script does not reset an existing administrator's password.

### 4. Frontend

In a second terminal:

```bash
cd frontend
npm ci
npm start
```

The Angular app runs at `http://localhost:4200`.

## Environment Configuration

See `backend/.env.example`.

Required:
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: long, random secret (at least 32 characters in production)
- `CLIENT_URL`: allowed frontend origin(s)

Optional:
- `TRYON_PROVIDER_URL`: HTTPS endpoint implementing the documented ThreadLine try-on adapter contract
- `TRYON_API_KEY`: secret key for that external provider

Never commit `.env` files or publish database credentials, JWT secrets, artwork, or administrator passwords.

## Build and Test

Backend:

```bash
cd backend
npm ci
npm run build
npm test
```

Frontend:

```bash
cd frontend
npm ci
npm run build -- --configuration production
npm run test -- --watch=false
```

GitHub Actions runs backend and Angular checks for pull requests targeting `main`.

## Deployment

- **Frontend:** Vercel, with `frontend` as the root directory.
- **Backend:** Render, configured through `render.yaml`.
- Set private environment variables in hosting dashboards; never commit them.
- Set backend `CLIENT_URL` to the exact deployed frontend origin.
- Confirm the backend health endpoint after each production deployment.
- After merging the premium catalogue seed changes, run the manual `Seed ThreadLine Products` workflow to insert the new demo apparel products.
- Configure the optional AI provider only after reviewing its privacy and data-retention terms.

See [Premium Platform Roadmap](docs/PREMIUM_PLATFORM_ROADMAP.md) for implementation scope and remaining production-release work.

---

Built as a full-stack software engineering portfolio project.
