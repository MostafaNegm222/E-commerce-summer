// The API answers in JSON and is read by the storefront on another origin, so
// these headers are the strict ones: nothing may be framed, sniffed, cached as
// HTML, or allowed to run script if a response is ever opened directly.
// Cross-Origin-Resource-Policy stays cross-origin because the storefront reads
// this API from a different host.

const HEADERS = {
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
  "Referrer-Policy": "no-referrer",
  "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
  "Permissions-Policy": "geolocation=(), microphone=(), camera=()",
  "Cross-Origin-Resource-Policy": "cross-origin",
}

function securityHeaders(req, res, next) {
  for (const [name, value] of Object.entries(HEADERS)) {
    res.setHeader(name, value)
  }
  next()
}

securityHeaders.HEADERS = HEADERS

module.exports = securityHeaders
