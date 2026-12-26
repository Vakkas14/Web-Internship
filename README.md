# E-commerce storefront

The React 19 storefront uses an Express API backed by Supabase PostgreSQL, Auth, and Storage. The catalog includes an interactive 3D hero and photo-first product pages with an optional GLB viewer.

## Run locally

Use Node.js 22.12 or later and run `npm install` from the repository root. Run `npm run dev` and open [the storefront](http://localhost:5173). Vite proxies `/api` to Express on port 5000. Without Supabase credentials the sample catalog remains browsable, including its 3D headphone preview. Accounts, writes, and checkout require Supabase.

## Connect Supabase

1. Use a Supabase project intended for this application. Run the SQL in [the storefront migration](supabase/migrations/20261216125746_storefront.sql) in its SQL Editor, or apply it with the linked Supabase CLI's `supabase db push`.
2. Copy [the environment template](backend/.env.example) to `backend/.env`. Set the project URL, publishable key, and server-only secret key. Never put the secret key in a Vite variable or the browser.
3. To populate a development project, set a unique `SEED_PASSWORD` in `backend/.env` and run `npm run data:import`. The sample accounts default to `admin@example.com`, `seller@example.com`, and `john@example.com`. Override these via `SEED_ADMIN_EMAIL`, `SEED_SELLER_EMAIL`, and `SEED_CUSTOMER_EMAIL` when needed. Seed reruns preserve existing product stock. For an unseeded project, register the first admin, then set `profiles.is_admin` for that account in Supabase.
4. Configure the Supabase Auth Site URL for the deployed storefront and enable email confirmation for public sign-ups. Serve the storefront and its API under one origin, or configure the backend's `FRONTEND_ORIGIN` and your frontend host's API routing.

Catalog data and authentication now use Supabase IDs. Existing MongoDB users, documents, and browser carts containing old product IDs need a separate data migration. The seeder imports the provided sample catalog.

## Manage products and orders

Admins and sellers can create products and upload JPEG, PNG, WebP, or GLB files from their product management screens. The public `storefront-media` bucket serves these assets. Sellers can post raw JPEG, PNG, or WebP bytes to `/api/media?purpose=seller-logo` with their bearer token and the file's content type to update their logo. Uploaded files have a 20 MB limit.

Checkout calculates stock, prices, tax, and shipping inside one PostgreSQL transaction. An admin can record a manual payment. For paid orders, an admin can mark delivery complete, and a seller can do so for an order containing only their products. A live PayPal integration requires a payment provider callback and transaction verification.

Run `npm run build --prefix frontend` for a production bundle.
