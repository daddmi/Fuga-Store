# FUGA STORE Website Documentation

## 1. Purpose

FUGA STORE is a campus marketplace for Federal University Gashua. Visitors can browse products, services, and accommodation. Registered customers can order products, save favourites, and make service or property requests. Approved vendors and property agents manage their listings in role-specific workspaces.

The interface follows the sage-and-paper design direction in [DESIGN.md](./DESIGN.md). The design guide is the source of truth for colors, spacing, responsive behavior, accessibility, and component styling.

## 2. Technology

- React 18 and TypeScript
- Vite 6 for local development and production builds
- React Router 6 for client-side routes
- Supabase JavaScript client for authentication, database access, and Storage
- Vitest and Testing Library for automated tests

## 3. Application structure

| File | Responsibility |
| --- | --- |
| `src/main.tsx` | Application shell, routes, public navigation, session restoration, role resolution, and account menu |
| `src/pages.tsx` | Supabase client, marketplace/service/property discovery, listing details, seller information, and authentication screens |
| `src/dash.tsx` | Customer, vendor, agent, and admin workspaces; role checks; records and forms; category loading; product creation |
| `src/photos.tsx` | Product/property galleries, image validation and compression, uploads, previews, ordering, replacement, and removal |
| `src/info.tsx` | Cart and checkout, request flows, help/contact screens, and policy/document pages |
| `src/styles.css` | Design tokens, components, responsive layouts, and interaction states |
| `index.html` | Browser metadata and app theme |
| `public/manifest.webmanifest` | Installable web app metadata |

## 4. Routes and page areas

### Public storefront

| Route | Purpose |
| --- | --- |
| `/` | Homepage, search entry point, featured products, and marketplace paths |
| `/marketplace` | Product search, categories, filters, sorting, and listings |
| `/marketplace/category/:slug` | Products in a database-backed category |
| `/product/:id` | Product details, photos, seller, stock, cart, and favourites |
| `/services` and `/services/category/:slug` | Service discovery |
| `/services/:id` | Service details and request form |
| `/accommodation` and `/accommodation/category/:slug` | Property discovery |
| `/accommodation/:id` | Property details and inspection request |
| `/search` | Search results |
| `/seller/:id` | Public seller information |
| `/cart` | Cart review, collection/delivery selection, and order placement |
| `/checkout/done/:id` | Order confirmation |
| `/about`, `/help`, `/contact` | About and support |
| `/policies` and policy routes | Legal and marketplace guidance pages |

### Authentication

- `/login`
- `/register`
- `/forgot-password`
- `/reset-password`
- `/verify-email`

### Authenticated workspaces

All workspaces are routed under `/account/*`, `/vendor/*`, `/agent/*`, and `/admin/*`. `src/dash.tsx` defines the actual pages and actions for each role. Customers manage orders, favourites, requests, inspections, profile, and notifications. Vendors manage products, services, orders, payments, quotes, delivery areas, bank details, and applications. Agents manage properties, inspection requests, payments, and bank details. Admin pages cover users, applications, listings, categories, featured products, complaints, announcements, and audit records.

The route list and permitted actions in `src/dash.tsx` are authoritative; this document does not promise functionality that is not implemented there.

## 5. Authentication and authorization

1. The Supabase client enables session persistence, token refresh, and auth callback detection.
2. The app listens for Supabase auth state changes. While a session or role is being restored, it displays a loading state instead of rendering the wrong account menu.
3. Approved roles are read from `public.user_roles`; account status comes from `public.profiles`.
4. Account navigation routes users to the workspace matching their approved role. Admin takes precedence, followed by vendor, agent, then customer.
5. A signed-out visitor entering a protected workspace is sent to `/login?next=...`; the original path, query, and hash are preserved.
6. Workspace screens verify role and account state before showing role-specific data. Signing out clears the Supabase session.
7. UI checks are not a security boundary by themselves. Database Row Level Security policies remain responsible for protecting records and Storage objects.

Never put a password, service-role key, personal access token, or other secret in client code or documentation. The browser only needs the Supabase project URL and a publishable/anon key.

## 6. Main customer flows

### Product discovery and ordering

1. The storefront loads active categories and available products from Supabase.
2. Product cards show listing data, price in Nigerian naira, stock, and seller information where available.
3. A customer can add available stock to a browser-local cart and save favourites when signed in.
4. Checkout groups products by vendor. Customers select campus collection or a vendor-configured delivery option.
5. Order creation is performed by the database RPC `create_order_with_delivery`.
6. Payment is made directly to each vendor by bank transfer. The app records a transfer reference/evidence; a receipt is not proof of payment. Vendors confirm receipt only after checking their bank account.
7. Unpaid stock is held for five days according to the current order flow.

FUGA STORE does not hold customer payments in the documented checkout flow.

### Services

Customers send a request with details and a preferred time. Providers respond and may issue or negotiate a quote. Requests, quotes, completion confirmation, and direct payment confirmation are represented in the corresponding Supabase records and RPCs.

### Accommodation

Customers review property information and inspection fees, then request an inspection. Agents respond to inspection requests and record payment status separately from inspection status.

## 7. Vendor products and categories

The product form loads category rows from `public.categories`, filtering by `type = 'product'` and active status. Categories are database records, not a frontend hardcoded list. Product rows reference `categories.id` through `products.category_id`.

Product prices are stored as integer kobo in `price_kobo`; the UI formats them as Nigerian naira. Stock is stored in `stock_on_hand`. Product status values used by the app include `available`, `draft`, `out_of_stock`, and `hidden`.

When a vendor creates a product, the app:

1. Requires a category selection and 5–8 product images.
2. Creates the listing as a draft.
3. Compresses and uploads the images.
4. Saves the `product_images` records and storage paths.
5. Changes the requested listing status only after all image uploads succeed.

If image upload fails, the product remains a draft so the vendor can finish it from My Products. A product cannot be made available unless it has 5–8 image records.

## 8. Product images and Supabase Storage

- Bucket: `listing-images`
- The listing-image bucket is public for storefront image display; do not put private or sensitive images there.
- The app accepts JPEG, PNG, and WebP selections. It compresses images to WebP or JPEG, scales the longest side to at most 1,000 px, and requires each upload to be below 1 MB.
- Images are stored under a user/listing path such as `<user-id>/<listing-id>/<random-name>.webp`.
- `product_images` records include the product ID, storage path, sort order, primary-image flag, and file size.
- Vendors can preview, reorder, replace, and remove images. The first image is initially primary.
- Receipts use a separate `receipts` bucket and signed URLs.
- Storage and table policies must continue to restrict uploads and mutations to approved owners. Never loosen policies to make an upload succeed.

The public bucket means anyone who has an image URL can view that image. Only publish photos that are appropriate for a public listing and that the uploader has permission to use.

## 9. Supabase data model overview

The current app interacts with, among other tables:

- Accounts and roles: `profiles`, `user_roles`
- Marketplace: `categories`, `products`, `product_images`, `featured_products`, `public_sellers`
- Vendors and orders: `vendor_profiles`, `orders`, `vendor_orders`, `order_items`, `payment_records`, `vendor_delivery_fees`
- Services: `service_listings`, `service_requests`, `service_quotes`
- Accommodation: `property_agent_profiles`, `properties`, `property_images`, `property_inspections`, `inspection_payments`
- Support and activity: `complaints`, `notifications`, `contact_messages`, `audit_logs`

Database RPCs handle sensitive or multi-row operations such as order creation, order collection, payment confirmation, service progression, and inspection responses. Preserve those server-side rules when changing the UI.

## 10. Design, accessibility, and performance

- Warm background `#F7F8F3`, paper surface `#FFFEFA`, pale mint `#EDF4EE`, border `#E4E8E0`, campus green `#24664F`, deep green `#194C3A`, and forest ink `#183229`.
- The public header provides desktop category menus and a mobile slide-in drawer with expandable sections.
- Search, categories, and filters remain usable at narrow widths. Listing cards reflow instead of forcing horizontal scroll.
- Keyboard support includes Escape/outside-click menu dismissal, visible focus, semantic labels, and skip navigation.
- The interface respects reduced-motion preferences and uses lazy-loaded listing thumbnails.
- Loading, error, and empty states should use actual query results; never fill empty states with invented transactions, sellers, prices, reviews, or inventory.

See [FUGA-STORE-WIREFRAME.svg](./FUGA-STORE-WIREFRAME.svg) for a responsive storefront layout sketch.

## 11. Local development and validation

Requirements: Node.js 20 or later and npm.

```powershell
npm install
npm run dev
npm test
npm run build
npm run preview
```

Configuration is supplied through environment variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_KEY` (publishable/anon key only)
- Optional: `VITE_MAINTENANCE=true` to render the maintenance screen

Do not commit `.env` files. Never put a Supabase service-role key in a `VITE_` variable.

The latest recorded local validation for the current UI changes was 9 passing tests and a successful production build. Browser checks covered protected-route redirects, the public homepage, desktop menu keyboard/outside-click behavior, mobile drawer scroll locking, and responsive widths from 320 px through 1440 px. The production build reported a large JavaScript chunk; code-splitting can be considered separately.

## 12. Supabase migration and deployment workflow

The live Supabase project is on its `main` / Production branch and has remote migration history. At the last inspection, this repository did not contain a local `supabase/` configuration or migration baseline. Do not apply ad-hoc SQL to Production or use `migration repair` to guess the history.

Before any database change:

1. Authenticate the Supabase CLI locally without sharing a personal access token.
2. Link this repository to the intended project.
3. Fetch and inspect the existing remote migration history.
4. Create a new migration file for the approved change, review it, then apply it through the CLI.
5. Verify the resulting schema, policies, and behavior.

The CLI can be run with `npx supabase` after it is installed in the project or supplied through an approved local installation method. The project reference is configured in the project owner's Supabase dashboard; confirm the target is correct before applying migrations.

For deployment, the repository README describes the Vercel Vite deployment and required environment variables. Configure Supabase auth redirect URLs for both local development and the live site.

## 13. Current live-project status and outstanding work

Read-only inspection of the live Supabase dashboard found:

- The `categories` and `products` tables exist, but both had zero rows at the last inspection. The product category picker therefore has no active category options until approved category rows are added.
- `products.category_id` is a foreign key but is nullable in the live schema. The product form requires a category; enforcing the same requirement in the database is an approved pending migration.
- Existing RLS policies were present for active category reads, available product reads, approved vendor ownership, and product-image ownership.
- The `listing-images` bucket existed with a 1 MB limit and WebP/JPEG MIME types. Its upload policy checked the authenticated user's first path segment and an approved vendor/agent role. The `product_images` policy tied image records to products owned by approved vendors.
- The selected starter product categories (Electronics, Fashion, Phone accessories, Stationery, Home & hostel supplies) were approved for a future migration but had not yet been inserted.
- No products, product images, or demo listings have been added to the live project.
- The website's legal policy text is draft content; owner/operator details and Nigerian legal review are still required before treating it as effective policy.
- Real authentication, live category reads, product uploads, vendor-role behavior, and RLS behavior still require end-to-end testing with an authorized test account.

Treat these as observations from the last read-only dashboard inspection, not a guarantee of current state. Recheck before a Production migration.

## 14. Operational notes

The repository README records current free-tier caveats, including the built-in email sender's testing limitations, project pausing after inactivity, database/storage limits, and backup considerations. Configure custom SMTP and a backup/export routine before inviting real users.
