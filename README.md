# Smart Canteen (prototype)
Order First. Get Your Token. Skip the Queue.

## Run
Run `python -m http.server 8000` in this folder (on some systems `python3`) and open http://localhost:8000.
No install or build step. It can also be hosted on any static host.

## Accounts
Customers need no account. Every sample business uses password `demo123`:
main@abc.demo, juice@abc.demo, snacks@abc.demo, canteen@xyz.demo, coffee@xyz.demo,
murugan@hotel.demo, anandha@hotel.demo, fresh@hotel.demo

## Demo
Tab 1: choose College Canteens or Small Hotels, pick an outlet, order.
Tab 2 (same browser): `#staff`, log in as that outlet and update the status.

## Implemented
Business registration, per-business login, menu (add, price, availability, remove), orders and tokens,
college and location search, cart, tracking. All sample businesses are fictional.

## Limitations
- Data is in localStorage: one browser only, no sync between devices.
- Outlet separation and login are enforced by front-end code only. Anyone with developer tools can bypass them. Real use needs a server.
- Passwords of registered accounts are hashed, but this is still not secure authentication. Use dummy passwords.
- No payments, SMS or GPS. Food pictures are emoji unless staff add a photo link.
