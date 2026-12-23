# E-Commerce (Angular + Express)

[![CI](https://github.com/MostafaNegm222/E-commerce-summer/actions/workflows/ci.yml/badge.svg)](https://github.com/MostafaNegm222/E-commerce-summer/actions/workflows/ci.yml)

A full-stack online store: an Angular storefront in front of an Express and MongoDB REST API. Visitors browse, search, filter and sort the catalogue; accounts are confirmed by email; admins manage the catalogue and the accounts.

- Live storefront: https://e-commerce-summer.vercel.app
- Live API: https://e-commerce-summer-fzvj.vercel.app
- Tests: [![CI](https://github.com/MostafaNegm222/E-commerce-summer/actions/workflows/ci.yml/badge.svg)](https://github.com/MostafaNegm222/E-commerce-summer/actions/workflows/ci.yml) (Jest for the API, Vitest for the client, on every push)

## 1. Demo account

```
email:    mostafanegmnti+demo@gmail.com
password: Demo12345!
```

It is a normal customer account, created for the demo: it can browse the catalogue and open its own profile. The catalogue itself is public, so you can look around without signing in at all. Admin screens need an admin account, which is made by hand (see section 7), not from this demo login.

## 2. What it does

**Storefront (`Frontend/`)**

- Home and about pages, and a public product catalogue with search, category filter, sorting and pagination.
- Product details page for any product.
- Sign up with a one-time code by email, login, forgot and reset password, and a profile page with a photo upload.
- Route guards: the auth pages redirect a signed-in visitor, `/admin` is limited to the `admin` role.
- An HTTP interceptor adds the saved JWT as a Bearer token to every API call.
- Admin area: a dashboard with product statistics, a form to add a product, the catalogue as an admin sees it, and the account list. The API underneath also supports editing, soft delete and hard delete for both.

**API (`Backend/`)**

- `/auth`: signup, confirm email, login (JWT valid 7 days), forgot and reset password, `GET /me`.
- `/products`: public list with filtering (`gt`, `gte`, `lt`, `lte`), search, sort, field selection and pagination; public get one; admin-only create, update, soft delete, delete, deleted list, statistics. Categories are `clothes`, `sports` and `electronics`.
- `/users`: admin-only list, create and delete; a signed-in account may read and update its own record.
- `/uploads/signature`: signed Cloudinary upload, for signed-in users.
- Passwords hashed with bcryptjs, email through Nodemailer, one global error handler.

## 3. How it is built

**Layers.** `routes` -> `controllers` -> `models`, with three pieces doing the repetitive work: `utils/ApiFeatures.js` turns the query string into filter, search, sort, field selection and pagination; `utils/catchAsync.js` wraps async handlers so a rejected promise reaches the error handler instead of hanging the request; `middlewares/globalError.js` turns every error into one JSON shape.

**Auth.** Signup hashes the password with bcryptjs and stores a hashed one-time code with a ten-minute expiry; the plain code only ever travels by email. Login compares the password and refuses an account whose email is not confirmed. The API answers with a JWT carrying the account id and role, and `middlewares/authMiddleware.js` re-reads the account on every request, so a deleted account or a changed role applies immediately rather than when the token expires. `restrictTo(...roles)` and `selfOrAdmin` decide what the caller may touch.

**Data model.** Two collections. `User`: name, email, hashed password, role (`user` or `admin`), `isConfirmed`, Cloudinary image, and the reset/confirmation fields, which are `select: false` so they never leave the API by accident. `Product`: name, description, price, category, image, plus `isDeleted` and `deletedAt` for soft deletes.

**Decisions worth knowing**

- *Soft delete before hard delete.* A product or an account is flagged `isDeleted` and hidden everywhere first, so a mistake is recoverable; the hard delete stays available to an admin.
- *The catalogue is public, the writes are not.* Browsing needs no account, which is what a store should do; creating, editing and deleting products, managing accounts and requesting an upload signature all need a signed-in account, and the catalogue and account writes need the admin role.
- *An account may only change its own record.* `PATCH /users/:id` runs `auth` then `selfOrAdmin`, and the controller drops `role`, `isConfirmed` and `password` from a non-admin's request, so nobody can promote themselves. Passwords only change through the reset-password route, which hashes them.
- *The role lives in the database, not only in the token.* The token carries the role, but `authMiddleware` loads the account each time, so revoking an admin takes effect on the next request.
- *Vitest with jsdom for the client.* No Karma and no browser needed in CI; the specs sit next to the components.

## 4. Technologies

- **Frontend**: Angular ^22.1.0 (standalone components, signals, `httpResource`, lazy routes), Bootstrap ^5.3.8 with @ng-bootstrap/ng-bootstrap ^21.0.0, bootstrap-icons, ngx-sonner toasts, RxJS ~7.8.0, TypeScript ~6.0.2, Vitest ^5.0.0 with jsdom
- **Backend**: Node.js, Express ^5.2.1, MongoDB with Mongoose ^9.9.5, JWT ^9.0.3, bcryptjs ^3.0.3, Nodemailer ^10.0.1, nanoid, morgan, cors, dotenv, Jest ^30.5.2
- **Services**: Vercel for both deployments, MongoDB Atlas for the database, Cloudinary for image uploads, an SMTP account for the confirmation and reset emails
- **CI**: GitHub Actions, `.github/workflows/ci.yml`

## 5. Requirements and run steps

- Node.js 22 and npm
- A MongoDB database (local or Atlas)
- The values in `Backend/.env.example`

**Backend**

```bash
cd Backend
npm install
cp .env.example .env   # then fill it in (section 6)
npm start              # nodemon api/index.js
```

**Frontend** (a second terminal)

```bash
cd Frontend
npm install
npm start              # ng serve on http://localhost:4200
```

## 6. Environment variables

Backend `.env` (listed in `Backend/.env.example`; no secrets are stored in the repo):

| Variable | Purpose |
| --- | --- |
| `PORT` | Port the API listens on |
| `PRODUCTION_DATABASE` | MongoDB connection string read by `config/connectDB.js` |
| `LOCAL_DATABASE` | Local connection string, for running against a local database |
| `SALT_ROUNDS` | bcryptjs salt rounds |
| `SECRET_KEY` | Secret used to sign JWTs |
| `USER_EMAIL`, `USER_PASS` | SMTP account for the confirmation and reset emails |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE` | SMTP server settings |
| `FRONTEND_URL` | Where the client runs, for links in emails |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Cloudinary credentials for the upload signature |

The frontend needs no environment variables.

## 7. Tests

```bash
cd Backend && npm test     # Jest: the API helpers and middlewares
cd Frontend && npm test    # Vitest through ng test: guards, interceptor, services, components
```

Both run on every push and pull request in GitHub Actions; the badge at the top is that workflow.

## 8. Quality and accessibility

Measured on the live storefront with Lighthouse (desktop, December 2026): **performance 92, accessibility 100, best practices 100, SEO 100**. The accessibility work was two fixes: the amber accent was darkened (`--amber-dark` `#a95f18` -> `#94520f`) so the small eyebrow labels clear the 4.5:1 contrast ratio, and a `robots.txt` was added so crawlers get a valid file.

## 9. Known limits

- No cart or checkout: the store shows a catalogue and accounts, it does not take orders or money.
- No admin account creation from the UI. An admin is made by hand in the database or with `Backend` access, by design.
- The `Backend` lock file lags `package.json`, so the CI job installs with `npm install` instead of `npm ci`. To switch it: `cd Backend && rm -rf node_modules package-lock.json && npm install`, commit the new lock, then change the workflow's Backend step to `npm ci`.
- The API answers browsers only from the storefront and its preview deployments (`Backend/utils/allowedOrigins.js`). Another front end would need its origin added there.
