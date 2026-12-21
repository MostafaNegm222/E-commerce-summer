const User = require("../models/user.model")

// The schema is the last line of defence: even a caller that reaches the model
// directly cannot store a password shorter than the policy allows.
describe("password policy", () => {
  const base = { name: "Sam", email: "sam@example.com" }

  test("refuses a seven-character password", () => {
    const error = new User({ ...base, password: "abcdefg" }).validateSync()
    expect(error?.errors?.password).toBeDefined()
    expect(error.errors.password.message).toContain("8")
  })

  test("accepts an eight-character password", () => {
    const error = new User({ ...base, password: "abcdefgh" }).validateSync()
    expect(error?.errors?.password).toBeUndefined()
  })

  test("still requires a password at all", () => {
    const error = new User({ ...base }).validateSync()
    expect(error?.errors?.password).toBeDefined()
  })
})
