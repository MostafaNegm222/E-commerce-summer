# Security notes

E-Commerce (Angular + Express) is a portfolio project. This file says what is protected, what is not, and how to report a problem.

## What is in place

- A password must be at least eight characters. The rule lives in the schema and in the signup and reset routes, so it holds whatever the client sends, and the two screens say the same thing instead of letting the server be the first to object.
- Passwords are hashed with bcryptjs using the `SALT_ROUNDS` setting, and the hash is `select: false` so it never leaves the API by accident.
- A new account gets a six-digit one-time code, stored only as a bcrypt hash with a ten-minute expiry. The plain code only ever travels in the email. Login refuses an account until the code is confirmed.
- Sessions are JWTs signed with HS256 and expiring after seven days. The verification pins the algorithm, so a token must be signed the way this API signs them.
- `authMiddleware` re-reads the account on every request, so a deleted or soft-deleted account stops working immediately instead of when its token expires.
- Reads are public and writes are not: creating, editing, soft-deleting and deleting products, listing and managing accounts, and requesting a Cloudinary upload signature all need a signed-in account, and the product and account writes need the `admin` role.
- An account may read and update only its own record (`selfOrAdmin`), and the update drops `role`, `isConfirmed` and `password` from a non-admin request, so nobody can promote themselves. Passwords only change through the reset-password route, which hashes them.
- The account list and the deleted-account list are admin-only, and responses strip the reset and confirmation fields before they leave the API.
- Profile pictures are resized in the browser and uploaded to Cloudinary with a signature the API issues to a signed-in account, so the Cloudinary secret never reaches the client.
- A browser may read this API only from the storefront and its preview deployments: the origin list lives in `Backend/utils/allowedOrigins.js`, allowed callers get the `Access-Control-Allow-Origin` header back, and any other site gets no header at all. Requests with no origin (a health check, a server-to-server call) are unaffected.
- No secrets live in the repository. `Backend/.env.example` carries names and placeholders only.
- Every response carries the headers this JSON API needs: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, `Content-Security-Policy: default-src 'none'; frame-ancestors 'none'`, no device permissions, and `Cross-Origin-Resource-Policy: cross-origin` so the storefront on another host can still read it. `X-Powered-By` is off, and a JSON body over 100 kB is refused with 413 before it is parsed.
- A request that carries a Mongo operator (`$gt`, `$ne`) or a dotted field name anywhere in its body, query string or route params is refused with `400` before a controller sees it, and the auth routes separately require their email, password and code fields to be text. This was a real hole: `{"email": {"$gt": ""}}` on the deployed login used to match an account instead of failing.
- The routes that take a password or a one-time code are rate limited per caller: login and email confirmation ten attempts per fifteen minutes, signup and password-reset mail five per hour, each budget counted on its own so one route cannot spend another's. A blocked caller gets `429` with `Retry-After`. The counters are per process, so on a serverless host a warm instance keeps its own tally (see the limits below).

## Known limits

- The origin list is short and maintained by hand: a second front end, a custom domain or a partner site needs its origin added to `Backend/utils/allowedOrigins.js`, or its browser calls will be dropped.
- Query building is not schema-validated: the routes refuse Mongo operators and dotted field names, and the auth routes demand text, but nothing checks every other field against an expected shape.
- The rate limiter counts in memory, so it is a speed bump rather than a wall: several warm instances each allow their own budget, and a restart forgets the tally. Behind a shared store (Redis, Upstash) it would be exact.
- The rate limiter keys on the caller's address, so a whole office or mobile network behind one address shares a budget.
- The JWT is kept in the browser's local storage, so an XSS bug would expose it. The app renders user text through Angular's default escaping and has no raw-HTML sinks.
- The admin UI can add products; editing and deleting them is available in the API but not in the screens yet.

## Reporting

Open an issue on this repository without posting private details, or message the owner on GitHub.
