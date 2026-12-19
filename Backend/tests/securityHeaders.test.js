const securityHeaders = require("../middlewares/securityHeaders")

function fakeRes() {
  return {
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value
    },
  }
}

describe("securityHeaders", () => {
  test("stops the browser from guessing the content type", () => {
    const res = fakeRes()
    securityHeaders({}, res, jest.fn())
    expect(res.headers["X-Content-Type-Options"]).toBe("nosniff")
  })

  test("refuses to be framed", () => {
    const res = fakeRes()
    securityHeaders({}, res, jest.fn())
    expect(res.headers["X-Frame-Options"]).toBe("DENY")
    expect(res.headers["Content-Security-Policy"]).toContain("frame-ancestors 'none'")
  })

  test("runs no script and leaks no referrer from a JSON response", () => {
    const res = fakeRes()
    securityHeaders({}, res, jest.fn())
    expect(res.headers["Content-Security-Policy"]).toContain("default-src 'none'")
    expect(res.headers["Referrer-Policy"]).toBe("no-referrer")
  })

  test("keeps the API readable from the storefront's origin", () => {
    const res = fakeRes()
    securityHeaders({}, res, jest.fn())
    expect(res.headers["Cross-Origin-Resource-Policy"]).toBe("cross-origin")
  })

  test("closes the device permissions the API never asks for", () => {
    const res = fakeRes()
    securityHeaders({}, res, jest.fn())
    const policy = res.headers["Permissions-Policy"]
    expect(policy).toContain("geolocation=()")
    expect(policy).toContain("microphone=()")
    expect(policy).toContain("camera=()")
  })

  test("lets the request continue", () => {
    const next = jest.fn()
    securityHeaders({}, fakeRes(), next)
    expect(next).toHaveBeenCalledTimes(1)
  })
})
