# ThreadLine — Fashion E-commerce Platform

ThreadLine is a full-stack fashion storefront for clothing and everyday accessories. It combines a responsive Angular shopping experience with a TypeScript/Express API and MongoDB-backed product inventory.

**Live storefront:** https://threadline-kappa-three.vercel.app  
**Backend health:** https://threadline-api-xc04.onrender.com/api/health  
**Source code:** https://github.com/supun22lakshan/Threadline

> **Current launch status:** Product browsing, accounts, catalogue management and the persistent shopping bag are available. Online payment processing is intentionally disabled; checkout is currently an availability notice and does not collect personal or payment details.

## Highlights

### Storefront
- Responsive catalogue for Men, Women and Accessories
- Featured arrivals and complete product collection views
- Category filtering and reactive price sorting
- Product sizes and stock availability
- Quick-add shopping bag with quantity controls
- Persistent cart stored in the browser
- Branded image fallbacks when an external product image is unavailable
- Responsive navigation for desktop and mobile

### Accounts and administration
- Customer registration and login
- JWT-authenticated API requests
- Role-protected administrator routes
- Product creation, editing and deletion
- Inventory, featured-product and low-stock overview
- Server-side product input validation

### Reliability and safeguards
- Product prices and stock are read from the database by the API
- Product IDs, quantities, sizes and stock are validated server-side in the order workflow
- Payment routes return an unavailable response while online payments remain disabled
- Product seeding is idempotent and updates sample image URLs without overwriting existing stock, prices or other catalogue fields
- GitHub Actions checks backend and frontend production builds and tests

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
│   ├── src/middleware/        # Authentication and authorization
│   └── src/scripts/           # Product and admin seed scripts
├── frontend/
│   └── src/app/
│       ├── components/        # Storefront, cart, account and admin UI
│       ├── services/          # API, auth and cart services
│       ├── core/models/       # Frontend data models
│       └── guards/            # Route guards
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

### 2. Seed sample products (optional)

```bash
npm run seed
```

The seed script inserts missing sample products and synchronizes their image URLs. Existing product prices, stock, sizes and other catalogue fields are preserved.

### 3. Create an administrator (one time)

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the backend environment, then run:

```bash
npm run seed:admin
```

Use a unique, strong password. The script does not reset an existing administrator's password.

### 4. Frontend

In a second terminal:

```bash
cd frontend
npm ci
npm start
```

The Angular app runs at `http://localhost:4200`.

## Environment Configuration

See `backend/.env.example` for the complete template.

Important settings:
- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: long, random secret (at least 32 characters in production)
- `CLIENT_URL`: allowed frontend origin; multiple origins may be comma-separated
- `ADMIN_EMAIL` and `ADMIN_PASSWORD`: used only by the one-time administrator seed script

Never commit `.env` files or publish database credentials, JWT secrets or administrator passwords.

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
- Set private environment variables in the hosting dashboards; do not commit them.
- Set the backend `CLIENT_URL` to the exact deployed frontend origin.
- Confirm the backend health endpoint after each production deployment.
- Run the manual `Seed ThreadLine Products` workflow only when intentionally synchronizing the sample catalogue.

## Roadmap

- Complete the storefront visual refresh and responsive review.
- Continue improving catalogue and account experience.
- Re-enable online payments only after a separate secure end-to-end payment integration and production verification.

---

Built as a full-stack portfolio project using Angular, Node.js, Express, TypeScript and MongoDB.
