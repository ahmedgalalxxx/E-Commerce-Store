# E-Commerce Store

A full-stack clothing e-commerce app: a React storefront and admin panel on top of a Node.js/Express REST API with JWT auth and an embedded SQLite database. It runs with no external database to install.

> **Status:** a learning/portfolio project. Payment is Cash on Delivery only, and there are no automated tests for the API. Don't deploy it as-is to take real orders (see [Known limitations](#known-limitations)).

## Features

**Customers**
- Browse and filter products, with size/colour variants and per-variant stock
- Register and log in (JWT)
- Cart and wishlist
- Checkout with coupon codes (Cash on Delivery)
- Order history, order cancellation and printable invoices
- Saved addresses and profile editing
- Product reviews, limited to customers who bought the item

**Admin**
- Separate admin login and dashboard
- Create, edit and delete products and variants, with image upload (up to 5 images)
- View all orders and update their status
- Create and manage discount coupons

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, React Router 7, Axios, Create React App |
| Backend | Node.js, Express 4, JWT (`jsonwebtoken`), `bcryptjs`, Multer |
| Database | SQLite via `sqlite3` (file created on first run) |

## Quick start

Requires Node.js 18+ and npm.

```bash
git clone https://github.com/ahmedgalalxxx/ecommerce-store.git
cd ecommerce-store/clothing-store
```

**1. API** (port 5002)

```bash
cd server
npm install
cp .env.example .env   # then set JWT_SECRET (see below)
npm run dev            # or: npm start
```

On first start the server creates `clothing-store/database.sqlite` and seeds six demo products. Check it with `curl localhost:5002/health`.

**2. Storefront** (port 3000), in a second terminal

```bash
cd clothing-store/client
npm install
npm start
```

Open http://localhost:3000. The client calls `http://localhost:5002/api` (set in `client/src/services/api.js`).

### Admin account

The admin is `admin@auraluxe.com`. To set (or reset) its password to the demo value `admin123`, run this from `clothing-store/server` after the first start:

```bash
node reset-admin.js
```

Then sign in at http://localhost:3000/admin/login. **Change this password before exposing the app anywhere.**

### Configuration

Set these in `clothing-store/server/.env`. The file is git-ignored.

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `5002` | API port |
| `JWT_SECRET` | random per start | Signing key for auth tokens. If unset, a temporary one is generated and everyone is logged out on restart. Always set it outside local dev. |

Generate a secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

## Project structure

```
.
├── clothing_db.sql          # Legacy PostgreSQL schema export (reference only; not used at runtime)
└── clothing-store/
    ├── client/              # React app (pages, components, API services, styles)
    └── server/
        ├── src/
        │   ├── app.js           # Express entry point
        │   ├── config/          # env config + SQLite adapter
        │   ├── controllers/     # request handlers
        │   ├── middleware/      # auth, admin, uploads, errors
        │   ├── models/          # schema creation, seed data, queries
        │   ├── routes/          # route definitions
        │   └── utils/           # validation, helpers
        ├── uploads/             # uploaded product images
        └── reset-admin.js       # admin password reset script
```

## API overview

All routes are under `/api`. "Auth" means a `Authorization: Bearer <token>` header from `POST /auth/login`.

| Area | Routes | Access |
|---|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/current` | public / auth |
| Products | `GET /products`, `GET /products/:id`, `GET /products/variants/:id` | public |
| | `POST /products`, `PUT /products/:id`, `DELETE /products/:id` | admin |
| Cart | `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:id`, `DELETE /cart/items/:id` | auth |
| Wishlist | `GET /wishlist`, `POST /wishlist/items`, `DELETE /wishlist/items/:id` | auth |
| Orders | `POST /orders`, `GET /orders/my-orders`, `GET /orders/:id`, `POST /orders/:id/cancel`, `GET /orders/:id/invoice` | auth |
| | `GET /orders/admin/all`, `PATCH /orders/:id/status` | admin |
| Reviews | `GET /reviews/products/:id`, `GET /reviews/check/:productId`, `POST /reviews`, `PUT /reviews/:id`, `DELETE /reviews/:id` | public / auth |
| Coupons | `GET /coupons/validate/:code` | public |
| | `GET/POST /coupons`, `GET/PUT/DELETE /coupons/:id` | admin |
| Users | `GET/PUT /users/profile`, `GET/POST /users/addresses`, `PUT/DELETE /users/addresses/:id` | auth |
| Uploads | `POST /uploads/image`, `POST /uploads/images` | admin |

## Known limitations

- **No test suite** for the API. The client only has the default CRA test stub.
- **Payments:** Cash on Delivery only. No payment gateway.
- **Tokens never expire** (`jwt.sign` is called without `expiresIn`) and CORS is open to all origins.
- **Seeded admin hash is corrupted.** The SQLite adapter rewrites `$1`, `$2`, … in SQL text, which mangles the bcrypt hash in the seed, so the seeded admin can't log in until you run `node reset-admin.js`.
- **`clothing_db.sql`** is an old PostgreSQL schema from an earlier version of the project. The running app uses SQLite and creates its own schema in `server/src/models/sqlite_init.js`.

## License

MIT (as declared in the package manifests).
