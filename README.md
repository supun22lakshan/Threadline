# ThreadLine — Fashion E-commerce Platform

ThreadLine is a full-stack fashion e-commerce application built with Angular, Node.js, Express, TypeScript and MongoDB. Customers can explore products, manage a persistent shopping cart, create an account and check out through PayHere Sandbox. Administrators can manage the product catalogue and inventory.

## Features

### Customer experience
- Responsive clothing and accessories catalogue
- Browse by category and sort products by price
- Product sizes, stock availability and featured items
- Shopping cart with quantity controls and browser persistence
- Customer registration and login
- Billing and delivery address collection
- PayHere Sandbox checkout
- Payment confirmation based on the server-to-server notification, not the browser return page
- Cart is cleared only after the backend confirms successful payment

### Administration
- JWT-protected administrator access
- Create, edit and delete products
- Manage product prices, sizes, images, featured status and stock
- Server-side validation for product data

### Payment and order safeguards
- Product prices are reloaded from MongoDB during checkout; browser-submitted prices are not trusted
- Product IDs, quantities, sizes and stock are validated by the API
- PayHere notification signature, merchant ID, amount and currency are verified
- Repeated payment notifications are handled idempotently
- Stock is deducted only after a verified successful payment
- Paid orders with a stock conflict are marked for manual fulfilment review

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | Angular 21, TypeScript, Tailwind CSS |
| Backend | Node.js, Express.js, TypeScript |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens, bcrypt |
| Payments | PayHere Sandbox |
| Deployment | Vercel (frontend), Render (backend) |
| CI | GitHub Actions |

## Repository Structure

```text
Threadline/
├── backend/                 # Express API, models and business logic
├── frontend/                # Angular application
├── .github/workflows/       # CI build checks
├── render.yaml              # Render deployment blueprint
└── README.md
```

## Run Locally

### Requirements
- Node.js 22
- npm
- MongoDB Atlas database (or local MongoDB)
- PayHere Sandbox merchant credentials for payment testing

### 1. Backend

```bash
cd backend
npm ci
```

Create `.env` from `.env.example` and configure MongoDB, JWT and PayHere values.

```bash
npm run dev
```

The API starts at `http://localhost:5000`.

### 2. Seed sample products (optional)

```bash
npm run seed
```

The seed script inserts missing sample products and preserves existing catalogue records and stock. It does not delete the current catalogue.

### 3. Create the administrator (one time)

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the backend environment, then run:

```bash
npm run seed:admin
```

Use a unique password with at least 12 characters. The script will not reset an existing administrator's password.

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
- `PAYHERE_MODE`: `sandbox` for testing or `live` only after merchant setup
- `PAYHERE_MERCHANT_ID` and `PAYHERE_MERCHANT_SECRET`
- `PAYHERE_RETURN_URL`, `PAYHERE_CANCEL_URL`, `PAYHERE_NOTIFY_URL`

Production mode refuses missing payment credentials, missing callback URLs, a weak JWT secret, and localhost frontend origins.

Never commit `.env` files or publish database credentials, JWT secrets, admin passwords or payment merchant secrets.

## Build and CI

Run backend build:

```bash
cd backend
npm ci
npm run build
```

Run Angular production build:

```bash
cd frontend
npm ci
npm run build -- --configuration production
```

GitHub Actions runs both production builds for pushes to the production-readiness branch and pull requests targeting `main`.

## Deployment

- The Render blueprint is in `render.yaml`. Create the backend service from this blueprint and enter the private environment values in Render.
- The Angular production build uses `frontend/src/environments/environment.production.ts`.
- Vercel settings should use `frontend` as the Root Directory. The Vercel configuration sets the Angular output directory and SPA route fallback.
- After the Render service is created, confirm its actual service URL and update the production Angular API URL and PayHere notification URL if the generated domain differs.
- Configure the actual Vercel production domain in Render's `CLIENT_URL`.
- Keep PayHere in Sandbox until the deployed checkout and notification flow has been tested end to end.

## Current Project Status

The production-readiness work is being developed on `feature/production-readiness`. It must pass the CI build checks and deployed smoke tests before it is merged into `main` or presented as a live production application.
