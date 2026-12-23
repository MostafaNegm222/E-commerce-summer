// Who may call this API from a browser. The storefront and the local dev server
// are named outright; Vercel gives every preview deployment its own host, so
// those are matched by shape instead of being listed one by one.
//
// A request with no Origin header (curl, a health check, a server-to-server
// call) is not a browser request, so CORS has nothing to say about it and it is
// allowed to continue.

const ALLOWED_ORIGINS = [
  "https://e-commerce-summer.vercel.app",
  "http://localhost:4200",
  "http://127.0.0.1:4200",
]

const PREVIEW_ORIGIN = /^https:\/\/e-commerce-summer(-[a-z0-9]+)*\.vercel\.app$/

function isAllowedOrigin(origin) {
  if (!origin) return true
  return ALLOWED_ORIGINS.includes(origin) || PREVIEW_ORIGIN.test(origin)
}

function corsOrigin(origin, callback) {
  // Refusing without an error keeps the API answering; the browser is the thing
  // that drops the response when the header is missing.
  callback(null, isAllowedOrigin(origin))
}

module.exports = { isAllowedOrigin, corsOrigin, ALLOWED_ORIGINS }
