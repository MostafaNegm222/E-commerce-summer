// MongoDB treats a field name that starts with "$" as an operator and a name
// with a "." as a path, so a body like {"email": {"$gt": ""}} stops being a
// lookup for one address and becomes "any address". Nothing this API accepts
// needs either shape, so a request carrying one is refused before it reaches a
// controller. Express 5 exposes req.query through a getter, so this checks the
// input instead of rewriting it.

// A name that holds "$", "." or a bracket is never a field this API reads.
// The bracket case matters: a host that parses `price[$gt]=0` the simple way
// hands over the literal name "price[$gt]", which is just as much an attempt.
const OPERATOR_OR_PATH = /[$.[\]]/

function findForbiddenName(value, path) {
  if (Array.isArray(value)) {
    for (let index = 0; index < value.length; index++) {
      const hit = findForbiddenName(value[index], `${path}[${index}]`)
      if (hit) return hit
    }
    return null
  }
  if (value && typeof value === "object") {
    for (const [name, item] of Object.entries(value)) {
      if (OPERATOR_OR_PATH.test(name)) return path ? `${path}.${name}` : name
      const hit = findForbiddenName(item, path ? `${path}.${name}` : name)
      if (hit) return hit
    }
  }
  return null
}

function sanitizeInput(req, res, next) {
  const where = [
    ["body", req.body],
    ["query", req.query],
    ["params", req.params],
  ]

  for (const [place, value] of where) {
    if (findForbiddenName(value, "")) {
      // The field name is not echoed back: it came from the caller and adds
      // nothing the caller does not already know.
      return res.status(400).json({
        success: false,
        message: `The request ${place} holds a field name this API does not accept`,
      })
    }
  }

  next()
}

sanitizeInput.findForbiddenName = findForbiddenName

module.exports = sanitizeInput
