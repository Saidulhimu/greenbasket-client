# GreenBasket — Smart Grocery Marketplace & Delivery System (Client)

**GreenBasket** is a full-stack, multi-store organic grocery marketplace and delivery platform connecting household shoppers with verified local grocery stores, store managers, and platform administrators.

## Live Links & Repositories
- **Live Website:** [https://greenbasket-bazar.vercel.app](https://greenbasket-bazar.vercel.app)
- **Live API Server:** [https://greenbasket-server-indol.vercel.app](https://greenbasket-server-indol.vercel.app)
- **Client Repository:** [https://github.com/Saidulhimu/greenbasket-client](https://github.com/Saidulhimu/greenbasket-client)
- **Server Repository:** [https://github.com/Saidulhimu/greenbasket-server](https://github.com/Saidulhimu/greenbasket-server)

## Purpose
Traditional neighborhood grocery shopping and manual store order tracking are slow and fragmented. GreenBasket solves this by uniting real-time store inventory, multi-image product browsing, transparent unit pricing, cart and coupon calculation, Cash on Delivery and Stripe Checkout payments, live order fulfillment notifications, and a Gemini-powered Grocery Shopping Assistant inside one responsive Warm Nature interface.

## Key Features
- **Public Storefront & Warm Nature UI:**
  - 3-slide animated hero carousel, dynamic **Featured Products**, **Special Offers**, **Why Choose GreenBasket?**, **Shop by Category**, and **How GreenBasket Works** sections with Framer Motion transitions.
  - Slide-over **Quick Cart Drawer** with a live **Free Delivery Progress Bar** (free delivery on orders ৳1,200+) accessible from any page.
- **Advanced Shop & Private Product Details:**
  - Debounced search, category filters, on-discount and in-stock toggles, price/discount sorting, and server-backed pagination.
  - Multi-image gallery with interactive **Image Zoom Lightbox**, **Related Groceries**, Wishlist toggle, and **Verified Buyer Reviews & Star Ratings** (restricted strictly to delivered customer orders).
- **Authentication & Route Protection:**
  - Email/Password Login & Registration (Normal User / Store Manager) with uppercase/lowercase/length password validation, Google Social Login, and reload-safe private route guards.
- **Role-Based Dashboards:**
  - **Admin Dashboard:** Real-time MongoDB aggregation KPIs & Recharts charts, Store Manager active/inactive management, filterable Payment Transactions, **Manage Coupons** with instant customer notification broadcast, and profile settings.
  - **Store Manager Dashboard:** Strict store-isolated inventory & sales analytics, **Low-Stock Quick Restock** alerts (`+5` / `+15`), 3-image product CRUD with unit selector, searchable **Manage Orders** status progression (`pending` → `confirm` → `Processing` → `Ready for Delivery` → `Out for Delivery` → `Delivered` / `cancel`), and profile settings.
  - **Customer Dashboard:** Order activity analytics & chart, **My Wishlist**, **My Cart**, **Checkout** with Promo Coupon validation, Stripe Checkout & Cash on Delivery, printable single-page **Payment Receipt**, **My Orders** with cancellation & status tracking, and profile settings.
- **Gemini AI Grocery Assistant:** Floating catalog-aware shopping assistant for meal planning, unit explanations, weekly lists, and in-stock alternatives.

## NPM Packages Used
- `react`, `react-dom`, `react-router-dom`
- `tailwindcss`, `@tailwindcss/vite`
- `framer-motion`
- `lucide-react`
- `recharts`
- `axios`
- `react-hot-toast`

## Environment Variables
Create a `.env` file in the client root directory:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
VITE_STRIPE_PUBLIC_KEY=your_stripe_publishable_key
```

## Local Setup
```bash
npm install
npm run dev
```

## Verification Scripts
```bash
npm run lint
npm run build
```
