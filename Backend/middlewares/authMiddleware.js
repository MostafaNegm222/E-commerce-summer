const jwt = require("jsonwebtoken")
const User = require("../models/user.model")
const AppError = require("../utils/AppError")
const auth = async (req,res,next) => {
    if (req.headers.authorization) {
        const token = req.headers.authorization.split(" ")[1]   // Bearer token 
        // Pin the algorithm: a token must be signed the way this API signs them.
    const decode = jwt.verify(token, process.env.SECRET_KEY, { algorithms: ["HS256"] })
        const user = await User.findOne({isDeleted:false,_id:decode._id})
        if (!user) {
            // The token is still valid but the account is gone: say so instead
            // of handing a null user to the routes that read req.user.role.
            return next(new AppError(401,'please login again ! token is invalid'))
        }
        req.user = user
        next()
    } else {
        return next(new AppError(401,'You are unauthorized please login first !'))
    }
}

module.exports = auth
