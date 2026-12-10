const router = require("express").Router()
const { getAllUsers, createUser, getDeletedUsers, getOneUser, updateUser, softDeleteUser, DeleteUser } = require("../controllers/user.controller")
const auth = require("../middlewares/authMiddleware")
const restrictTo = require("../middlewares/restrictTo")
const selfOrAdmin = require("../middlewares/selfOrAdmin")



// The full account list is admin-only: a normal account must not be able to
// read other people's records.
router.route("/").get(auth,restrictTo("admin"),getAllUsers).post(auth,restrictTo("admin"),createUser)

router.route("/deleted-users").get(auth,restrictTo("admin"),getDeletedUsers)


router.route("/:id").get(auth,selfOrAdmin,getOneUser).patch(auth,selfOrAdmin,updateUser).delete(auth,restrictTo("admin"),DeleteUser)
router.route("/:id/soft-delete").patch(auth,restrictTo("admin"),softDeleteUser)



module.exports = router
