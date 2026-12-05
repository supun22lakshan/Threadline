# ThreadLine — Interview Preparation Notes

This document records the current implementation and gives a factual structure for discussing the project in a technical interview. Only describe work you personally understand and contributed to.

## 1. Short project introduction

ThreadLine is a full-stack fashion e-commerce storefront for clothing and accessories. The frontend is built with Angular and TypeScript. The backend is a Node.js/Express API written in TypeScript, with MongoDB and Mongoose for persistent product and user data. The frontend is deployed on Vercel and the API on Render.

## 2. Architecture overview

```text
Customer / Administrator
          |
          v
Angular + TypeScript frontend
  |       |         |
  |       |         +-- CartService (browser-persisted cart)
  |       +------------ AuthService (session state)
  +-------------------- Product and account UI
          |
          | HTTP requests (Bearer token for protected routes)
          v
Express + TypeScript REST API
  |             |
  |             +-- JWT authentication and admin role middleware
  +------------------ Product and authentication routes
          |
          v
Mongoose models
          |
          v
MongoDB Atlas

Deployment:
Angular frontend -> Vercel
Express API      -> Render
CI               -> GitHub Actions
```

## 3. Main implemented capabilities

- Browse products and filter the catalogue by category.
- Sort products by price and browse featured/new-arrival content.
- Register and log in with email and password.
- Passwords are hashed with bcrypt before being stored.
- API authentication uses signed JWTs with a two-hour expiry.
- Administrator-only product create, update and delete endpoints.
- Server-side validation for product fields, image URL protocol, price, stock and sizes.
- Browser-persisted shopping bag with quantity and stock-aware controls.
- Backend and frontend build/test checks run through GitHub Actions.
- Product seed workflow synchronizes sample image URLs while preserving existing catalogue values.

## 4. Important technical decisions to explain

### Why Angular and TypeScript?
Angular provides a structured component, routing and dependency-injection model. TypeScript adds static types to frontend and backend code, making data contracts and refactoring easier to reason about.

### Why Express and MongoDB?
Express provides a lightweight REST API layer. MongoDB stores product and user documents, while Mongoose provides schemas and model-based database access.

### How is administrator access protected?
Protected product-management routes use authentication middleware to verify a JWT, followed by role middleware that checks for the administrator role. The frontend route guard is a user-experience layer; the backend middleware is the actual API access-control boundary.

### How are passwords handled?
Registration hashes passwords with bcrypt (12 salt rounds). Login compares the submitted password with the stored hash; the plaintext password is not stored.

### How is product input validated?
The API validates required strings, category membership, HTTPS image URLs, positive bounded prices, integer stock values, and size arrays before writing product data.

### How does the shopping bag work?
The Angular CartService maintains reactive cart state with RxJS and persists it in browser localStorage. It tracks product, size, quantity, price and stock information. The server must remain authoritative for any future order/payment flow.

### How is the project deployed?
The Angular frontend is hosted on Vercel. The Express API is hosted on Render and connects to MongoDB Atlas using private environment variables. GitHub Actions runs backend TypeScript build/tests and Angular production build/tests.

## 5. Current limitations — be transparent

- Online payment processing is intentionally disabled. Payment API requests return HTTP 503 until a complete merchant setup and secure end-to-end integration are implemented and verified.
- The browser currently stores the JWT in localStorage. This is a known security trade-off because an XSS vulnerability could expose tokens. A stronger production design would use appropriately configured HttpOnly, Secure, SameSite cookies with CSRF protections and a carefully tested authentication migration.
- The cart is persisted in the browser, not synchronized to a customer account on the server.
- External product images depend on their image hosts remaining available; the UI includes fallback handling.
- A successful CI build does not replace full end-to-end testing of registration, login, administrator operations and checkout behavior.

## 6. Questions to practise

1. Explain the architecture from the browser to MongoDB.
2. What happens when a customer registers?
3. What is the difference between authentication and authorization?
4. Why must administrator permissions be checked by the backend?
5. How does JWT verification work in the API?
6. Why are passwords hashed instead of encrypted or stored as plain text?
7. How does the CartService keep the UI reactive?
8. Why should the backend validate price and stock rather than trusting the browser?
9. What do the GitHub Actions workflows test?
10. What would you improve before enabling real payments?
11. What is one security trade-off in the current implementation?
12. How would you test the product-management endpoints?

## 7. A good way to answer interview questions

Use this structure:
1. State the problem or requirement.
2. Explain the implementation in this repository.
3. Explain why that approach was chosen.
4. Mention one limitation or alternative.
5. Describe how you tested it.

Do not claim that online payments, production-grade security certification, or comprehensive end-to-end coverage exists unless those features are actually implemented and verified.
