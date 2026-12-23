const { isAllowedOrigin, corsOrigin } = require("../utils/allowedOrigins")

describe("CORS origins", () => {
  test("allows the storefront", () => {
    expect(isAllowedOrigin("https://e-commerce-summer.vercel.app")).toBe(true)
  })

  test("allows the local dev server on both spellings", () => {
    expect(isAllowedOrigin("http://localhost:4200")).toBe(true)
    expect(isAllowedOrigin("http://127.0.0.1:4200")).toBe(true)
  })

  test("allows a preview deployment of the same project", () => {
    expect(isAllowedOrigin("https://e-commerce-summer-git-main-mostafanegm.vercel.app")).toBe(true)
    expect(isAllowedOrigin("https://e-commerce-summer-abc123.vercel.app")).toBe(true)
  })

  test("allows a request that carries no origin at all", () => {
    // curl, a health check, a server-to-server call: not a browser, nothing to police.
    expect(isAllowedOrigin(undefined)).toBe(true)
    expect(isAllowedOrigin("")).toBe(true)
  })

  test("refuses another site", () => {
    expect(isAllowedOrigin("https://evil.example.com")).toBe(false)
    expect(isAllowedOrigin("http://localhost:3000")).toBe(false)
  })

  test("refuses a lookalike host that only starts with the right name", () => {
    expect(isAllowedOrigin("https://e-commerce-summer.vercel.app.evil.example")).toBe(false)
    expect(isAllowedOrigin("https://e-commerce-summer-evil.vercel.app.attacker.test")).toBe(false)
    expect(isAllowedOrigin("http://e-commerce-summer.vercel.app")).toBe(false)
  })

  test("answers the cors middleware without an error either way", () => {
    const allowed = jest.fn()
    corsOrigin("https://e-commerce-summer.vercel.app", allowed)
    expect(allowed).toHaveBeenCalledWith(null, true)

    const refused = jest.fn()
    corsOrigin("https://evil.example.com", refused)
    expect(refused).toHaveBeenCalledWith(null, false)
  })
})
