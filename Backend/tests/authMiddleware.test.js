// The gate every write and every account read passes through. It had no test,
// so these cover the ways a request can arrive without a usable credential.
jest.mock("../models/user.model", () => ({ findOne: jest.fn() }))

const jwt = require("jsonwebtoken")
const User = require("../models/user.model")
const auth = require("../middlewares/authMiddleware")

const SECRET = "test-secret-for-the-middleware"
process.env.SECRET_KEY = SECRET

function run(headers) {
  const req = { headers }
  const next = jest.fn()
  return auth(req, {}, next).then(() => ({ req, next }))
}

beforeEach(() => {
  User.findOne.mockReset()
})

describe("authMiddleware", () => {
  test("refuses a request with no authorization header", async () => {
    const { next } = await run({})
    const error = next.mock.calls[0][0]
    expect(error.status).toBe(401)
    expect(User.findOne).not.toHaveBeenCalled()
  })

  test("refuses a header that is not a bearer token", async () => {
    const { next } = await run({ authorization: "Basic abc123" })
    expect(next.mock.calls[0][0].status).toBe(401)
    expect(User.findOne).not.toHaveBeenCalled()
  })

  test("refuses a token that was not signed with this API's secret", async () => {
    const forged = jwt.sign({ _id: "abc" }, "some-other-secret", { algorithm: "HS256" })
    const { next } = await run({ authorization: `Bearer ${forged}` })
    expect(next.mock.calls[0][0].status).toBe(401)
    expect(User.findOne).not.toHaveBeenCalled()
  })

  test("refuses a tampered or unreadable token instead of failing as a server error", async () => {
    const { next } = await run({ authorization: "Bearer not-a-jwt" })
    const error = next.mock.calls[0][0]
    expect(error.status).toBe(401)
    expect(error.status).not.toBe(500)
  })

  test("refuses an expired token", async () => {
    const expired = jwt.sign({ _id: "abc" }, SECRET, { algorithm: "HS256", expiresIn: -10 })
    const { next } = await run({ authorization: `Bearer ${expired}` })
    expect(next.mock.calls[0][0].status).toBe(401)
    expect(User.findOne).not.toHaveBeenCalled()
  })

  test("refuses a valid token whose account has been deleted", async () => {
    User.findOne.mockResolvedValue(null)
    const token = jwt.sign({ _id: "abc" }, SECRET, { algorithm: "HS256" })
    const { next } = await run({ authorization: `Bearer ${token}` })
    expect(User.findOne).toHaveBeenCalledWith({ isDeleted: false, _id: "abc" })
    expect(next.mock.calls[0][0].status).toBe(401)
  })

  test("lets a valid token through and puts the account on the request", async () => {
    const account = { _id: "abc", role: "user" }
    User.findOne.mockResolvedValue(account)
    const token = jwt.sign({ _id: "abc", role: "user" }, SECRET, { algorithm: "HS256" })
    const { req, next } = await run({ authorization: `Bearer ${token}` })
    expect(req.user).toBe(account)
    expect(next).toHaveBeenCalledWith()
  })

  test("re-reads the account on every request rather than trusting the token's role", async () => {
    User.findOne.mockResolvedValue({ _id: "abc", role: "user" })
    // A token that claims admin is not enough on its own.
    const token = jwt.sign({ _id: "abc", role: "admin" }, SECRET, { algorithm: "HS256" })
    const { req } = await run({ authorization: `Bearer ${token}` })
    expect(req.user.role).toBe("user")
  })
})
