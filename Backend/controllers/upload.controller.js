const cloudinary = require("../utils/cloudinary")
const AppError = require("../utils/AppError")
const catchAsync = require("../utils/catchAsync")

// The browser needs a signature before it can upload an image to Cloudinary.
exports.getUploadSignature = catchAsync(async (req,res,next) => {
    if(!cloudinary.isConfigured()) return next(new AppError(500,`Image uploads are not configured on the server`))
    const requested = typeof req.body?.folder === "string" ? req.body.folder.trim() : ""
    const folder = requested || "e-commerce"
    res.status(200).json({
        success : true ,
        data : cloudinary.buildUploadSignature(folder)
    })
})
