const { signup, confirmEmail, login, forgetPassword, resetPassword, getMe } = require("../controllers/auth.controller")
const auth = require("../middlewares/authMiddleware")
const rateLimit = require("../middlewares/rateLimit")

const router = require("express").Router()

// These are the routes where a wrong guess is worth something, so each one gets
// its own budget per caller: a burst of logins cannot eat the signup budget.
const loginLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 })
const signupLimit = rateLimit({ windowMs: 60 * 60 * 1000, max: 5 })
const codeLimit = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 })
const mailLimit = rateLimit({ windowMs: 60 * 60 * 1000, max: 5 })


router.route("/signup").post(signupLimit, signup)
router.route("/confirm-email").post(codeLimit, confirmEmail)
router.route("/login").post(loginLimit, login)
router.route("/forget-password").post(mailLimit, forgetPassword)
router.route("/reset-password/:token").post(codeLimit, resetPassword)
router.route("/me").get(auth,getMe)




module.exports = router
