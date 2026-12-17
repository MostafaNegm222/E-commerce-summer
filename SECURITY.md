# Security notes

E-Commerce (Angular + Express) is a portfolio project. This file says what is protected, what is not, and how to report a problem.

## What is in place

- Passwords are hashed with bcryptjs using the `SALT_ROUNDS` setting, and the hash is `select: false` so it never leaves the API by accident.
- A new account gets a six-digit one-time code, stored only as a bcrypt hash with a ten-minute expiry. The plain code only ever travels in the email. Login refuses an account until the code is confirmed.
- Sessions are JWTs signed with HS256 and expiring after seven days. The verification pins the algorithm, so a token must be signed the way this API signs them.
- `authMiddleware` re-reads the account on every request, so a deleted or soft-deleted account stops working immediately instead of when its token expires.
- Reads are public and writes are not: creating, editing, soft-deleting and deleting products, listing and managing accounts, and requesting a Cloudinary upload signature all need a signed-in account, and the product and account writes need the `admin` role.
- An account may read and update only its own record (`selfOrAdmin`), and the update drops `role`, `isConfirmed` and `password` from a non-admin request, so nobody can promote themselves. Passwords only change through the reset-password route, which hashes them.
- The account list and the deleted-account list are admin-only, and responses strip the reset and confirmation fields before they leave the API.
- Profile pictures are resized in the browser and uploaded to Cloudinary with a signature the API issues to a signed-in account, so the Cloudinary secret never reaches the client.
- No secrets live in the repository. `Backend/.env.example` carries names and placeholders only.

## Known limits

- CORS is open to any origin (`cors({ origin: "*" })`). It is a public read API with token auth, so this does not hand out data, but a real deployment should name its client.
- There is no rate limiting, no Helmet-style security headers and no `mongo-sanitize`. Login and signup should be slowed down before this carries real accounts.
- The JWT is kept in the browser's local storage, so an XSS bug would expose it. The app renders user text through Angular's default escaping and has no raw-HTML sinks.
- Passwords need only six characters.
- The admin UI can add products; editing and deleting them is available in the API but not in the screens yet.

## Reporting

Open an issue on this repository without posting private details, or message the owner on GitHub.
