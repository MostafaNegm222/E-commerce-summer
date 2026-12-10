const { getUploadSignature } = require("../controllers/upload.controller")
const auth = require("../middlewares/authMiddleware")

const router = require("express").Router()

router.route("/signature").post(auth,getUploadSignature)

module.exports = router
