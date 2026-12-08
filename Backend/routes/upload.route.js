const { getUploadSignature } = require("../controllers/upload.controller")

const router = require("express").Router()

router.route("/signature").post(getUploadSignature)

module.exports = router
