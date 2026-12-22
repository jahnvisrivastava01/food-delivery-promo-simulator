# CraveOptima • Food Delivery Promo & Cart-Abandonment Engine

Built on Kaggle's **Food Delivery Order History Data** schema (`Order ID`, `City`, `Subzone`, `Items in order`, `Subtotal`, `Packaging charges`, `Discount`, `Total`, `Order status`, `KPT duration (minutes)`, `Order Placed At`).

## What's New in v2
- **Kaggle Order History Schema Support:** Pre-loaded with `data/order_history_kaggle_sample.csv` matching the exact Kaggle column headers. The full 21k-row `order_history_kaggle_data.csv` is now used by default.
- **Larger, Crisp Typography:** Upgraded base text scaling (`16px` root, `text-sm`/`text-base`/`text-lg` hierarchy) and added a concise **"What this studio solves"** context banner.
- **Full-Width Layout & Theme Toggle:** Edge-to-edge layout (`w-full min-h-screen`) with persistent Dark/Light mode switching.

## Run it
1. Start MongoDB, then copy `.env.example` to `.env`.
2. `npm install && npm run seed` (replaces existing cart sessions)
3. `npm start`
4. In a second terminal: `cd client && npm install && npm run dev`, then open http://localhost:5173

## Features
- Coupon simulator with editable commission, rider cost and delivery fee
- Paginated, searchable order list
- Charts: orders by hour, discount by area, top items

- Sign up and log in; data routes need a valid Firebase token

## Limitations
- The data holds placed orders only, so it cannot show where shoppers leave before ordering.
- The simulator uses fixed rules and assumed costs, not a trained model.
- Customer segments are rules defined in `seed.js`.
- Cost inputs affect the simulator only; historical margins use the seeded assumptions.
- Login is Firebase email and password: no password reset screen, and every account has the same access.
