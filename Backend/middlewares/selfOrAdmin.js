const AppError = require("../utils/AppError")

// A signed-in account may read and change its own record; an admin may touch
// anyone's. Everything else is refused.
module.exports = (req,res,next) => {
    const isSelf = String(req.user?._id) === String(req.params.id)
    if (isSelf || req.user?.role === "admin") return next()
    return next(new AppError(403,"You can only change your own account"))
}
