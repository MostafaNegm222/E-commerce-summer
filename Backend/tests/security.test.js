const selfOrAdmin = require("../middlewares/selfOrAdmin")

function runSelfOrAdmin(req) {
  let result = { called: false, error: undefined }
  const next = (error) => { result = { called: true, error } }
  selfOrAdmin(req, {}, next)
  return result
}

describe("selfOrAdmin", () => {
  test("lets an account through on its own record", () => {
    const out = runSelfOrAdmin({ user: { _id: "abc", role: "user" }, params: { id: "abc" } })
    expect(out.called).toBe(true)
    expect(out.error).toBeUndefined()
  })

  test("lets an admin through on anyone's record", () => {
    const out = runSelfOrAdmin({ user: { _id: "abc", role: "admin" }, params: { id: "xyz" } })
    expect(out.called).toBe(true)
    expect(out.error).toBeUndefined()
  })

  test("refuses another account's record", () => {
    const out = runSelfOrAdmin({ user: { _id: "abc", role: "user" }, params: { id: "xyz" } })
    expect(out.error).toBeDefined()
    expect(out.error.status).toBe(403)
  })
})
