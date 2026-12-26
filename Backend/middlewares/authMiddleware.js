const jwt = require("jsonwebtoken")
const User = require("../models/user.model")
const AppError = require("../utils/AppError")

const unauthorized = (message) => new AppError(401, message)

const auth = async (req, res, next) => {
    const header = req.headers.authorization
    if (!header) {
        return next(unauthorized('You are unauthorized please login first !'))
    }

    // "Bearer <token>" is the only shape this API issues, so anything else is
    // not a credential worth verifying.
    const [scheme, token] = header.split(" ")
    if (scheme !== "Bearer" || !token) {
        return next(unauthorized('You are unauthorized please login first !'))
    }

    let decode
    try {
        // Pin the algorithm: a token must be signed the way this API signs them.
        decode = jwt.verify(token, process.env.SECRET_KEY, { algorithms: ["HS256"] })
    } catch (err) {
        // A malformed, tampered or expired token is a client problem, not a
        // server error, so it answers 401 instead of falling through to a 500.
        return next(unauthorized('please login again ! token is invalid'))
    }

    const user = await User.findOne({ isDeleted: false, _id: decode._id })
    if (!user) {
        // The token is still valid but the account is gone: say so instead
        // of handing a null user to the routes that read req.user.role.
        return next(unauthorized('please login again ! token is invalid'))
    }

    req.user = user
    next()
}

module.exports = auth
