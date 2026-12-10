const { getAllProducts, createProduct, getDeletedProducts, getStates, getOneProduct, updateProduct, softDeleteProduct, DeleteProduct } = require("../controllers/product.controller")
const auth = require("../middlewares/authMiddleware")
const restrictTo = require("../middlewares/restrictTo")

const router = require("express").Router()


// Reading the catalogue is public; changing it is admin-only.
router.route("/").get(getAllProducts).post(auth, restrictTo("admin"), createProduct)

router.route("/deleted-products").get(auth, restrictTo("admin"), getDeletedProducts)
router.route("/get-states").get(getStates)


router.route("/:id").get(getOneProduct).patch(auth, restrictTo("admin"), updateProduct).delete(auth, restrictTo("admin"), DeleteProduct)
router.route("/:id/soft-delete").patch(auth, restrictTo("admin"), softDeleteProduct)



module.exports = router