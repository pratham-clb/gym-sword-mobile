# GymSword — Product Requirements

## Vision
Premium luxury fitness fashion mobile app. Apple-level minimalism meets craft-grade activewear. Black/charcoal/silver with subtle gold accents.

## Tech Stack
- **Frontend**: Expo SDK 54, React Native, expo-router (file-based), zustand state, expo-google-fonts (Outfit + Manrope)
- **Backend**: FastAPI + MongoDB (motor)
- **Auth**: JWT (HS256) + bcrypt, tokens stored via `expo-secure-store` through `@/src/utils/storage`
- **Payments**: Razorpay placeholder (UI ready, integration to add when keys provided); Cash on Delivery active

## Implemented Screens
1. **Splash** — Animated GS logo, gold accent, auto-routes based on auth + onboarding state
2. **Onboarding** — 3-slide carousel with Skip/Continue, persists `gs_onboarded`
3. **Auth** — Login, Register, Forgot Password (generic-response style)
4. **Home** — Hero auto-carousel, greeting, category cards, New Arrivals, Limited Edition, Trending, Best Sellers
5. **Shop** — Search, category chips, tag chips, sort bottom-sheet, 2-col grid
6. **Product Detail** — Image gallery, color/size pickers, reviews, wishlist heart, sticky Add-to-Bag + Buy Now
7. **Wishlist** — Saved products grid
8. **Cart** — Items list, qty controls, coupon (SWORD10 = 10% off), summary, sticky checkout
9. **Checkout** — Address form, payment method (Razorpay placeholder + COD), summary, place order
10. **Order Confirmation** — Success animation
11. **Orders list + detail** — Tracking timeline, invoice CTA
12. **Notifications** — Drops, offers, order updates
13. **Profile** — Avatar, tier badge, menu (orders/wishlist/addresses/notifications/settings/support/logout)
14. **Settings** — Dark-mode toggle (always on, premium), notifications, legal, future features (Try-On / AI Stylist / Loyalty — marked SOON)
15. **Support** — WhatsApp deep-link, contact form, accordion FAQ
16. **Addresses** — Saved address card

## Backend Endpoints (all `/api`)
- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`, `POST /auth/forgot-password`
- `GET /products` (filters: category, search, sort, tag), `GET /products/{id}`, `GET /categories`
- `GET /cart`, `POST /cart`
- `GET /wishlist`, `POST /wishlist`
- `POST /orders`, `GET /orders`, `GET /orders/{id}`
- `GET /notifications`

## Seeded Catalog (9 products)
- Joggers: Obsidian Tech, Midnight Sculpt, Gold Edition (Limited)
- Leggings: Sculpt High-Rise, Onyx Performance, Ivory Studio
- T-shirts: Heavyweight Oversized, Off-White Box, Gold Sword Edition (Limited)

## Smart Business Hook
Loyalty tier badge ("OBSIDIAN MEMBER") on Profile + Settings future-feature teasers (Loyalty Rewards, AI Stylist, Virtual Try-On) build anticipation and lay groundwork for premium retention.

## Notes
- Razorpay UI present but flagged "Coming soon" — falls back to COD.
- WhatsApp opens `wa.me` deep link.
- Push notifications NOT implemented (would require Emergent push integration + native build).
