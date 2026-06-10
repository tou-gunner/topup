# Termthuek — Game Top-Up Website (termthuek.com)

## Project Overview

A game top-up/recharge website where users can purchase in-game currency (diamonds, UC, etc.) for popular games (Free Fire, PUBG, Mobile Legends, Garena titles). Users enter their Player ID, select a package, pay via bank QR code transfer, upload payment slip, and receive top-up after admin approval.

## Tech Stack

- **Framework:** Next.js (App Router)
- **ORM:** Prisma with PostgreSQL
- **Styling:** Tailwind CSS (mobile-first)
- **Language:** TypeScript
- **Package Manager:** pnpm (always use pnpm, not npm/yarn)
- **Top-Up Provider:** Codashop API (primary, others planned for future)
- **Payment:** Manual bank QR code → upload slip → admin approval (bank transfer API planned for future)

## Architecture

### Route Groups

```
app/
  (public)/          # Customer-facing pages
  (admin)/admin/     # Admin dashboard (protected, all routes under /admin/*)
  api/               # API routes
```

### DDD-Lite Feature Structure

```
src/
  features/
    game/            # Game catalog management
      types.ts
      actions.ts     # Server actions
      queries.ts     # Data fetching
      components/    # Feature-specific components
      schemas.ts     # Zod validation schemas
    order/           # Order creation & tracking
      types.ts
      actions.ts
      queries.ts
      components/
      schemas.ts
    payment/         # Payment slip upload & verification
      types.ts
      actions.ts
      queries.ts
      components/
      schemas.ts
    topup/           # Top-up provider integration (Codashop)
      types.ts
      actions.ts
      providers/
        codashop.ts
      schemas.ts
    auth/            # Admin authentication
      types.ts
      actions.ts
      components/
      schemas.ts
  shared/
    components/      # Shared UI components (layout, buttons, etc.)
    lib/             # Utilities, helpers, constants
    hooks/           # Shared React hooks
```

### Key Domain Models (Prisma)

- **Game** — id, name, slug, icon, banner, provider, status
- **GameProduct** — id, gameId, name, denomination, price, providerProductId, status
- **Order** — id, orderNumber, gameId, productId, playerId, serverId, playerName, amount, status, createdAt
- **PaymentSlip** — id, orderId, imageUrl, bankRef, submittedAt, status
- **AdminUser** — id, email, passwordHash, role
- **TopUpLog** — id, orderId, provider, request, response, status, processedAt

### Order Status Flow

```
PENDING_PAYMENT → PAYMENT_UPLOADED → PAYMENT_APPROVED → PROCESSING → COMPLETED
                                   → PAYMENT_REJECTED (admin rejects)
                                                      → FAILED (provider error)
```

## Conventions

- Mobile-first responsive design — design for 375px width first, then scale up
- Use Server Components by default; Client Components only when needed (interactivity, hooks)
- Use Server Actions for mutations
- Use Zod for all input validation
- Use `next/image` for all images
- Prefer named exports over default exports
- No user registration/login required for public site — orders are tracked by order number
- Admin routes protected by session-based auth (middleware)
- All prices stored as integer cents in the database
- Use `Intl.NumberFormat` for currency display
- Feature folders are self-contained — avoid cross-feature imports (use shared/ for common code)

## Environment Variables

```
DATABASE_URL=                  # PostgreSQL connection string
CODASHOP_API_URL=              # Codashop API endpoint
CODASHOP_API_KEY=              # Codashop API key
CODASHOP_API_SECRET=           # Codashop API secret
AUTH_SECRET=                   # Admin auth secret
NEXT_PUBLIC_SITE_URL=          # Public site URL
S3_ENDPOINT=                   # S3-compatible endpoint
S3_REGION=auto                 # S3 region
S3_BUCKET=topup                # S3 bucket name
S3_ACCESS_KEY_ID=              # S3 access key
S3_SECRET_ACCESS_KEY=          # S3 secret key
S3_PUBLIC_URL=https://s3.mcins.la/topup  # Public URL for uploaded files
```

---

## Deployment

- **Server:** VPS with aaPanel (Nginx)
- **Build:** `pnpm build`
- **Process Manager:** PM2 (app name: `topup`)
- **Run:** `pm2 start topup` / `pm2 restart topup`
- **Reverse Proxy:** Nginx configured via aaPanel, proxies to Next.js port

---

## Implementation Checklist

Complete each phase in order. Mark items done as you go.

### Phase 0 — Project Bootstrap

- [x] Initialize Next.js project with TypeScript, Tailwind CSS, App Router
- [x] Set up Prisma with PostgreSQL connection
- [x] Create base folder structure (features/, shared/, route groups)
- [x] Configure path aliases in tsconfig (`@/features/*`, `@/shared/*`)
- [x] Create shared layout shell (mobile-first) with header, nav, footer
- [x] Set up environment variables (.env.local, .env.example)

### Phase 1 — Game Catalog (Public)

- [x] Create Prisma schema for Game and GameProduct models
- [x] Run initial migration
- [x] Seed database with sample games (Free Fire, PUBG, Mobile Legends, Garena)
- [x] Build `features/game/queries.ts` — fetchGames, fetchGameBySlug, fetchProducts
- [x] Build homepage: game grid with icons and names
- [x] Build game detail page: `/[gameSlug]` — shows packages/denominations
- [x] Mobile-first card layout with responsive grid

### Phase 2 — Order Flow (Public)

- [x] Create Prisma schema for Order model (with orderNumber generation)
- [x] Build `features/order/schemas.ts` — order creation validation (playerId, serverId, productId)
- [x] Build `features/order/actions.ts` — createOrder server action
- [x] Build order form on game detail page: Player ID input, server select (if applicable), package selection
- [x] Player ID validation UI feedback
- [x] Build order confirmation page: `/order/[orderNumber]` — shows order summary and payment instructions
- [x] Build order tracking page: `/track` — enter order number to check status

### Phase 3 — Payment Slip Upload (Public)

- [x] Create Prisma schema for PaymentSlip model
- [x] Build `features/payment/actions.ts` — uploadSlip server action (image upload handling)
- [x] Build `features/payment/schemas.ts` — slip upload validation (file type, size)
- [x] Build payment page UI: show static bank QR code image, upload slip form
- [x] Store uploaded slip images (local filesystem or cloud storage)
- [x] Update order status to PAYMENT_UPLOADED after slip submission
- [x] Show upload confirmation and status on order page

### Phase 4 — Admin Authentication

- [x] Create Prisma schema for AdminUser model
- [x] Build `features/auth/actions.ts` — login, logout server actions
- [x] Build admin login page: `(admin)/admin/login`
- [x] Set up middleware to protect `(admin)/admin/*` routes
- [x] Seed a default admin user
- [x] Build admin layout with sidebar navigation

### Phase 5 — Admin Dashboard & Order Management

- [x] Build admin dashboard: `(admin)/admin/dashboard` — order stats (pending, approved, completed counts)
- [x] Build admin orders list: `(admin)/admin/orders` — filterable by status, sortable by date
- [x] Build admin order detail: `(admin)/admin/orders/[id]` — view order info, player ID, payment slip image
- [x] Admin actions: approve payment, reject payment (with reason)
- [x] On approve → update order status to PAYMENT_APPROVED
- [x] On reject → update order status to PAYMENT_REJECTED, show reason to user on tracking page

### Phase 6 — Admin Game & Product Management

- [x] Build admin game list: `(admin)/admin/games` — CRUD for games
- [x] Build admin game form: create/edit game (name, slug, icon, banner, provider, status)
- [x] Build admin product list per game: `(admin)/admin/games/[id]/products`
- [x] Build admin product form: create/edit product (name, denomination, price, providerProductId, status)
- [x] Image upload for game icons and banners

### Phase 7 — Codashop Integration

- [ ] Build `features/topup/providers/codashop.ts` — API client (validate player, execute top-up)
- [ ] Build `features/topup/actions.ts` — processTopUp server action
- [ ] Create Prisma schema for TopUpLog model
- [ ] After admin approves payment → trigger top-up via Codashop API
- [ ] Log all API requests/responses in TopUpLog
- [ ] Update order status to COMPLETED or FAILED based on API response
- [ ] Admin can manually retry failed top-ups

### Phase 8 — Polish & Production Readiness

- [ ] Error handling: user-friendly error pages (404, 500)
- [ ] Loading states: skeleton loaders for all data-fetching pages
- [ ] Toast notifications for user actions (order created, slip uploaded)
- [ ] SEO: meta tags, Open Graph for game pages
- [ ] Rate limiting on order creation and slip upload
- [ ] Input sanitization audit
- [ ] Mobile responsiveness audit across all pages
- [ ] Favicon and PWA manifest

---

## Future Enhancements (Not in Current Scope)

- Additional top-up providers (Smile.one, UniPin, Razer Gold)
- Provider abstraction layer (strategy pattern for multi-provider)
- Automated bank transfer payment (API integration)
- User accounts with order history
- Promo codes and discount system
- Loyalty points / referral program
- Webhook-based order status notifications (email, LINE, Telegram)
- Analytics dashboard with revenue charts
