const sanitizeInput = require("../middlewares/sanitizeInput")

function fakeRes() {
  return {
    statusCode: null,
    body: null,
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

function run(req) {
  const res = fakeRes()
  const next = jest.fn()
  sanitizeInput(req, res, next)
  return { res, next }
}

describe("sanitizeInput", () => {
  test("lets an ordinary login body through", () => {
    const { next, res } = run({ body: { email: "a@b.co", password: "secret1" }, query: {}, params: {} })
    expect(next).toHaveBeenCalledTimes(1)
    expect(res.statusCode).toBe(null)
  })

  test("refuses a body that uses a Mongo operator as the email", () => {
    const { next, res } = run({ body: { email: { $gt: "" }, password: "x" }, query: {}, params: {} })
    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(400)
    expect(res.body.success).toBe(false)
  })

  test("refuses a nested operator", () => {
    const { next, res } = run({ body: { filter: { price: { $ne: 0 } } }, query: {}, params: {} })
    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(400)
  })

  test("refuses an operator inside an array", () => {
    const { next, res } = run({ body: { ids: [{ $gt: "" }] }, query: {}, params: {} })
    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(400)
  })

  test("refuses a dotted field name, which Mongo reads as a path", () => {
    const { next, res } = run({ body: { "user.role": "admin" }, query: {}, params: {} })
    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(400)
  })

  test("refuses an operator in the query string", () => {
    const { next, res } = run({ body: {}, query: { price: { $gt: "0" } }, params: {} })
    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(400)
  })

  test("refuses an operator in the route params", () => {
    const { next, res } = run({ body: {}, query: {}, params: { id: { $ne: null } } })
    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(400)
  })

  test("refuses a bracketed operator, which a simple parser keeps in the name", () => {
    const { next, res } = run({ body: {}, query: { "price[$gt]": "0" }, params: {} })
    expect(next).not.toHaveBeenCalled()
    expect(res.statusCode).toBe(400)
  })

  test("does not echo the field name back to the caller", () => {
    const { res } = run({ body: { email: { $gt: "" } }, query: {}, params: {} })
    expect(JSON.stringify(res.body)).not.toContain("$gt")
  })
})
