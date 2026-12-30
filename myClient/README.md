# GroceryAppy Frontend

React + TypeScript frontend for the GroceryAppy grocery management platform.

## Run locally

1. Install Node.js 22 or a compatible current LTS release.
2. Open this folder in a terminal.
3. Install dependencies:

   ```bash
   npm install
   ```

4. Check `.env` and set the API base URL used by your ASP.NET Core backend:

   ```env
   VITE_API_URL=http://localhost:5249/api
   ```

5. Start the frontend:

   ```bash
   npm run dev
   ```

6. Create a production build:

   ```bash
   npm run build
   ```

## Current frontend structure

- `src/features/auth` — login API and authentication context
- `src/features/dashboard` — live role-based dashboard summaries
- `src/features/users` — Store Owner account creation, editing and status management
- `src/features/stores` — store assignment and store profile management
- `src/features/products` — shared product catalog management
- `src/features/inventory` — store stock and price management
- `src/features/orders` — Admin order overview
- `src/features/shopping` — customer catalog, cart, checkout and order history
- `src/layout` — role-based application shell and navigation
- `src/api` — shared authenticated API client and typed data services

## Available workspaces

- **Admin:** dashboard, Store Owners, Stores, Global Products and Orders
- **Store Owner:** dashboard, assigned Stores and Inventory
- **Customer:** dashboard, Shopping and My Orders

The application uses a full-height desktop sidebar and a slide-out mobile navigation drawer. Dashboard statistics and all management and shopping data are loaded from the ASP.NET Core API; API errors are shown in the interface rather than replaced with sample values.
