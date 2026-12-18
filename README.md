# GreenBasket — Smart Grocery Marketplace & Delivery System (Client)

GreenBasket is a multi-store online grocery ordering and delivery platform connecting household customers with local grocery stores, store managers, and platform administrators.

## Live Website
- **Live URL:** _Add your deployed Vercel / Netlify URL here_
- **Server Repository:** https://github.com/Saidulhimu/greenbasket-server

## Purpose
Manual grocery shopping and store order tracking are time-consuming. GreenBasket centralizes product discovery, inventory management, cart and checkout calculation, SSLCommerz/COD payments, role-based dashboards, and a Gemini-powered Grocery Shopping Assistant in one responsive web application.

## Key Features
- **Public Storefront:** Responsive 3-slide hero banner, dynamic featured products, special discount offers, category aisles, workflow guide, and smooth Framer Motion viewport & hover transitions.
- **Shop with Search, Filtering & Pagination:** Debounced search, category filters, discount & stock availability toggles, sorting, and server-backed pagination.
- **Private Product Details & Session Persistence:** Protected product details with automatic post-login redirect and reload-safe JWT session persistence.
- **Role-Based Dashboards:**
  - **Admin Dashboard:** Aggregation analytics & Recharts visualizations, store manager activation/deactivation, filterable payment transactions, and profile management.
  - **Store Manager Dashboard:** Store-scoped inventory health & sales analytics, product creation & edit/delete CRUD, and incoming order status management.
  - **Customer Dashboard:** Order activity overview, interactive cart with live totals, delivery checkout (SSLCommerz online payment & Cash on Delivery), payment callback pages (`/success`, `/fail`, `/cancel`), order history & cancellation, and profile updates.
- **Grocery Shopping Assistant:** Integrated Google Gemini assistant connected securely via backend API for meal ingredients, weekly grocery lists, unit explanations, and catalog recommendations.

## NPM Packages Used
- `react`, `react-dom`, `react-router-dom`
- `tailwindcss`, `@tailwindcss/vite`
- `framer-motion`
- `lucide-react`
- `recharts`
- `axios`
- `react-hot-toast`

## Environment Variables
Create a `.env` file based on `.env.example`:
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
```

## Local Setup
```bash
npm install
npm run dev
```
