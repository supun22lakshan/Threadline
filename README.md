\# ThreadLine — Clothing E-commerce Platform



ThreadLine is a full-stack clothing e-commerce application that allows customers to browse clothing products, manage a shopping cart, and complete checkout. It also provides an administration area for managing products and inventory.



\## Technology Stack



\*\*Frontend\*\*

\- Angular 21

\- TypeScript

\- Tailwind CSS



\*\*Backend\*\*

\- Node.js

\- Express.js

\- TypeScript



\*\*Database\*\*

\- MongoDB

\- Mongoose



\*\*Payment Integration\*\*

\- PayHere Sandbox



\## Repository Structure



```text

ThreadLine/

├── backend/   # Express REST API and MongoDB models

├── frontend/  # Angular web application

├── .gitignore

└── README.md

```



\## Prerequisites



\- Node.js (version supported by Angular 21)

\- npm

\- MongoDB instance (local or MongoDB Atlas)

\- PayHere sandbox credentials (required only for payment testing)



\## Getting Started



\### 1. Clone the Repository



```bash

git clone <your-repository-url>

cd ThreadLine

```



\### 2. Backend Setup



```bash

cd backend

npm install

```



Create your local environment file:



```bash

cp .env.example .env

```



On Windows PowerShell, you can use:



```powershell

Copy-Item .env.example .env

```



Update `backend/.env` with your own configuration, including:



\- MongoDB connection URI

\- JWT secret

\- Frontend client URL

\- PayHere sandbox credentials and callback URLs



Start the backend development server:



```bash

npm run dev

```



The API runs at:



`http://localhost:5000`



\### 3. Frontend Setup



Open a second terminal:



```bash

cd frontend

npm install

npm start

```



The Angular application runs at:



`http://localhost:4200`



\## Main Features



\- Browse clothing products

\- Filter products by category

\- View product details

\- Add and manage items in a shopping cart

\- Customer registration and login

\- Checkout functionality

\- PayHere sandbox payment integration

\- Payment notification handling

\- Admin authentication and protected administration routes

\- Product and inventory management



\## Authentication and Security



\- JWT-based authentication

\- Role-based authorization for administrative operations

\- Protected backend routes for admin-only actions

\- Environment-based configuration for sensitive values



Administrative operations require an authenticated account with the appropriate admin role.



Never commit `.env` files or publish real database credentials, JWT secrets, API keys, or payment merchant secrets.



\## Build



\*\*Backend\*\*



```bash

cd backend

npm run build

```



\*\*Frontend\*\*



```bash

cd frontend

npm run build

```



\## Testing



Run frontend tests:



```bash

cd frontend

npm run test -- --watch=false

```



\## Payment Configuration



The application is configured for PayHere sandbox testing.



Live payment processing requires separate merchant credentials, production callback URLs, and end-to-end verification.



\## Deployment Notes



Before deploying:



\- Configure production environment variables.

\- Set the correct frontend URL in backend CORS settings.

\- Use secure JWT secrets.

\- Configure MongoDB access securely.

\- Configure PayHere production credentials and callback URLs when enabling live payments.

\- Test authentication, administration, checkout, and payment notifications in the deployed environment.



\## Repository Notes



The repository excludes local environment files, generated build output, and dependency folders through Git ignore rules.



This repository is maintained as a fresh Git repository.