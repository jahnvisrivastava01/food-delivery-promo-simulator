# CraveOptima: Food Delivery Promo Simulator

**Made by Jahnvi Srivastava**

A web app that tests which food delivery coupons bring orders while still making a profit.

**Live App:** https://food-delivery-promo-simulator.onrender.com/  
**Tech:** React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Firebase Authentication

## Features
- Coupon simulator (flat off, percentage off, free delivery)
- Editable commission, rider cost and delivery fee
- Paginated order list with search by order ID
- Charts for orders by hour, discount by area and top items
- Email/password and Google login
- Dark and light themes

## Dataset
Uses Kaggle's Food Delivery Order History Data (about 21,000 orders). The full file is not included in this repo. Download it and save it as `data/order_history_kaggle_data.csv` before running `npm run seed`.

## Run it
1. Install Node.js and MongoDB, and start MongoDB.
2. Create a Firebase project, enable Email/Password and Google sign-in, and put your web config in `client/src/firebaseConfig.js`.
3. Copy `.env.example` to `.env`.
4. Run `npm install`, `npm run seed` (replaces existing orders), then `npm start`.
5. In a second terminal, run `cd client`, `npm install`, then `npm run dev`.
6. Open http://localhost:5173

## Limitations
- The data has placed orders only, so it cannot show cart abandonment before ordering.
- The simulator uses fixed rules and assumed costs, not a trained model.
- Customer segments are rules defined in `seed.js`.
- Cost inputs affect the simulator only, not historical margins.
- There is no password reset, and every account has the same access.
