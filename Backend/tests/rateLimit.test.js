const rateLimit = require("../middlewares/rateLimit")

function fakeRes() {
  return {
    headers: {},
    statusCode: null,
    body: null,
    setHeader(name, value) {
      this.headers[name.toLowerCase()] = value
    },
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.body = payload
      return this
    },
  }
}

function fakeReq(ip = "1.2.3.4") {
  return { ip, socket: {} }
}

describe("rateLimit", () => {
  let clock

  beforeEach(() => {
    clock = 1_000_000
    jest.spyOn(Date, "now").mockImplementation(() => clock)
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  test("lets the first attempts through and blocks the one past the limit", () => {
    const limit = rateLimit({ max: 3, windowMs: 60_000 })

    for (let attempt = 1; attempt <= 3; attempt++) {
      const res = fakeRes()
      const next = jest.fn()
      limit(fakeReq(), res, next)
      expect(next).toHaveBeenCalledTimes(1)
      expect(res.statusCode).toBe(null)
      expect(res.headers["ratelimit-remaining"]).toBe(String(3 - attempt))
    }

    const res = fakeRes()
    const next = jest.fn()
    limit(fakeReq(), res, next)

    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(429)
    expect(res.body.success).toBe(false)
    expect(res.body.message).toMatch(/too many attempts/i)
    expect(res.headers["retry-after"]).toBe("60")
  })

  test("counts each caller on its own", () => {
    const limit = rateLimit({ max: 1, windowMs: 60_000 })

    const firstNext = jest.fn()
    limit(fakeReq("10.0.0.1"), fakeRes(), firstNext)
    expect(firstNext).toHaveBeenCalled()

    const secondCallerNext = jest.fn()
    limit(fakeReq("10.0.0.2"), fakeRes(), secondCallerNext)
    expect(secondCallerNext).toHaveBeenCalled()

    const repeatNext = jest.fn()
    limit(fakeReq("10.0.0.1"), fakeRes(), repeatNext)
    expect(repeatNext).not.toHaveBeenCalled()
  })

  test("starts a fresh window once the old one has passed", () => {
    const limit = rateLimit({ max: 1, windowMs: 60_000 })

    limit(fakeReq(), fakeRes(), jest.fn())
    const blocked = fakeRes()
    limit(fakeReq(), blocked, jest.fn())
    expect(blocked.statusCode).toBe(429)

    clock += 60_001

    const res = fakeRes()
    const next = jest.fn()
    limit(fakeReq(), res, next)
    expect(next).toHaveBeenCalledTimes(1)
    expect(res.statusCode).toBe(null)
    expect(res.headers["ratelimit-remaining"]).toBe("0")
  })

  test("two limiters keep separate counters", () => {
    const login = rateLimit({ max: 1, windowMs: 60_000 })
    const signup = rateLimit({ max: 1, windowMs: 60_000 })

    login(fakeReq(), fakeRes(), jest.fn())

    const signupNext = jest.fn()
    signup(fakeReq(), fakeRes(), signupNext)
    expect(signupNext).toHaveBeenCalled()
  })

  test("reset clears the counters", () => {
    const limit = rateLimit({ max: 1, windowMs: 60_000 })

    limit(fakeReq(), fakeRes(), jest.fn())
    limit.reset()

    const next = jest.fn()
    limit(fakeReq(), fakeRes(), next)
    expect(next).toHaveBeenCalled()
  })
})
