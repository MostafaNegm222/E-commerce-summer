// The schema only ever sees the hash, so a short password would sail past it.
// These tests call the controller itself with the model stubbed out, which also
// proves a refused signup never reaches the database.
jest.mock("../models/user.model", () => ({
  findOne: jest.fn(),
  create: jest.fn(),
  findByIdAndDelete: jest.fn(),
}))

jest.mock("../utils/sendEmail", () => jest.fn().mockResolvedValue(true))

const fakeUser = require("../models/user.model")
const controller = require("../controllers/auth.controller")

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

describe("signup password policy", () => {
  beforeEach(() => {
    fakeUser.findOne.mockReset()
    fakeUser.create.mockReset()
    fakeUser.findByIdAndDelete.mockReset()
  })

  test("refuses a seven-character password before touching the database", async () => {
    const next = jest.fn()

    await controller.signup(
      { body: { name: "Sam", email: "sam@example.com", password: "abcdefg" } },
      fakeRes(),
      next
    )

    expect(next).toHaveBeenCalledTimes(1)
    const error = next.mock.calls[0][0]
    expect(error.status).toBe(400)
    expect(error.message).toContain("8")
    expect(fakeUser.findOne).not.toHaveBeenCalled()
    expect(fakeUser.create).not.toHaveBeenCalled()
  })

  test("lets an eight-character password reach the account lookup", async () => {
    fakeUser.findOne.mockResolvedValue(null)
    fakeUser.create.mockResolvedValue({ _id: "abc", email: "sam@example.com", name: "Sam" })
    const next = jest.fn()

    await controller.signup(
      { body: { name: "Sam", email: "sam@example.com", password: "abcdefgh" } },
      fakeRes(),
      next
    )

    expect(fakeUser.findOne).toHaveBeenCalledTimes(1)
    const refusedForLength = next.mock.calls.some(([error]) => String(error?.message).includes("8 char"))
    expect(refusedForLength).toBe(false)
  })
})
