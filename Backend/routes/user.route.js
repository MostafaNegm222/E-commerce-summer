const router = require("express").Router()
const { getAllUsers, createUser, getDeletedUsers, getOneUser, updateUser, softDeleteUser, DeleteUser } = require("../controllers/user.controller")
const auth = require("../middlewares/authMiddleware")
const restrictTo = require("../middlewares/restrictTo")



// The full account list is admin-only: a normal account must not be able to
// read other people's records.
router.route("/").get(auth,restrictTo("admin"),getAllUsers).post(createUser)

router.route("/deleted-users").get(getDeletedUsers)


router.route("/:id").get(getOneUser).patch(updateUser).delete(DeleteUser)
router.route("/:id/soft-delete").patch(softDeleteUser)



module.exports = router
