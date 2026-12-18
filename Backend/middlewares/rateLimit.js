// A small fixed-window limiter for the routes that accept passwords or one-time
// codes, where guessing is the attack. Counters live in this process's memory,
// so on a serverless host every warm instance counts on its own: it raises the
// cost of a guessing run without being a hard guarantee. See SECURITY.md.

const MAX_TRACKED_CALLERS = 5000

function callerKey(req) {
  return req.ip || req.socket?.remoteAddress || "unknown"
}

function rateLimit({ windowMs = 15 * 60 * 1000, max = 10 } = {}) {
  const buckets = new Map()

  function dropExpired(now) {
    for (const [key, bucket] of buckets) {
      if (bucket.resetAt <= now) buckets.delete(key)
    }
  }

  const middleware = (req, res, next) => {
    const now = Date.now()
    if (buckets.size > MAX_TRACKED_CALLERS) dropExpired(now)

    const key = callerKey(req)
    let bucket = buckets.get(key)
    if (!bucket || bucket.resetAt <= now) {
      bucket = { count: 0, resetAt: now + windowMs }
      buckets.set(key, bucket)
    }

    bucket.count += 1
    const secondsLeft = Math.max(1, Math.ceil((bucket.resetAt - now) / 1000))

    res.setHeader("RateLimit-Limit", String(max))
    res.setHeader("RateLimit-Remaining", String(Math.max(0, max - bucket.count)))
    res.setHeader("RateLimit-Reset", String(secondsLeft))

    if (bucket.count > max) {
      res.setHeader("Retry-After", String(secondsLeft))
      return res.status(429).json({
        success: false,
        message: `Too many attempts. Try again in ${Math.ceil(secondsLeft / 60)} minute(s).`,
      })
    }

    next()
  }

  middleware.reset = () => buckets.clear()
  return middleware
}

module.exports = rateLimit
