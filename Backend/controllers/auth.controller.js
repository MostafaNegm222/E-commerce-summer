const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const crypto = require("crypto")
const {promisify} = require("util")
const User = require("../models/user.model");
const AppError = require("../utils/AppError");
const catchAsync = require("../utils/catchAsync");
const { customAlphabet } = require("nanoid");
const sendEmail = require("../utils/sendEmail");
const template = require("../utils/emailTemplate");

const jwtSign = promisify(jwt.sign)

// Everything these routes look an account up by must arrive as text. An object
// in that position is not a typo: it is how a Mongo operator gets smuggled into
// a query, and the middleware in front of these routes already refuses one.
const isText = (value) => typeof value === "string" && value.length > 0

// The schema checks the length of what it stores, and what it stores is the
// hash, so the plain password has to be measured here, before it is hashed.
const MIN_PASSWORD_LENGTH = 8
const shortPassword = (password) => isText(password) && password.length < MIN_PASSWORD_LENGTH

exports.signup = catchAsync(async (req,res,next) => {
    const {email,password,name,image} = req.body
    if(!isText(email) || !isText(password) || !isText(name)) return next(new AppError(400,`name, email and password are required`))
    if(shortPassword(password)) return next(new AppError(400,`password must be ${MIN_PASSWORD_LENGTH} char or more`))
    // email if email exist
    const findUser = await User.findOne({email,isDeleted:false})
    if(findUser) return next(new AppError(400,`This email is already used`))
    // hash password
    const hashPassword = await bcrypt.hash(password,+process.env.SALT_ROUNDS)
    // generate otp 
    const otp = customAlphabet("0123456789",6)()
    const confirmOTP = await bcrypt.hash(otp,+process.env.SALT_ROUNDS)
    const OTPExpired = Date.now() + 10 * 60 * 1000 
    // save user in database 
    const user = await User.create({email,name,image,password:hashPassword,confirmOTP,OTPExpired})
    // send otp to email - wait for the send so a failure is reported instead of
    // leaving a user who never got a code. Roll the account back so he can retry.
    try {
        await sendEmail(email,"Confirm Email",template(otp,name,"Confirm Email"))
    } catch (err) {
        console.error("Confirmation email failed:",err.message)
        await User.findByIdAndDelete(user._id)
        return next(new AppError(502,`We couldn't send the confirmation code to ${email}. Please try again in a moment.`))
    }

    user.isDeleted = undefined
    user.confirmOTP = undefined
    user.OTPExpired = undefined
    user.password = undefined

    res.status(201).json({
        success : true ,
        data : user
    })
})

exports.confirmEmail = catchAsync(async (req,res,next) => {
    const {email,confirmOTP} = req.body 
    if(!isText(email) || !isText(confirmOTP)) return next(new AppError(400,`email and code are required`))
    // check if email is exist 
    const findUser = await User.findOne({isDeleted:false,email})
    if(!findUser) return next(new AppError(400,`This email doesn't exist please signup first!`))
    // check if email is active
    if(findUser.isConfirmed) return next(new AppError(400,`This email is already active`))
    // check otp 
    const check = await bcrypt.compare(confirmOTP,findUser.confirmOTP)
    if(!check || !confirmOTP || findUser.OTPExpired < Date.now()) return next(new AppError(400,`Invalid OTP or Expired`)) 
    findUser.isConfirmed = true 
    findUser.confirmOTP = undefined 
    findUser.OTPExpired = undefined 
    await findUser.save()
    res.status(200).json({
        success : true ,
        message : `Email is confirmed please login`
    })
})


exports.login = catchAsync(async (req,res,next) => {
    const {email,password} = req.body 
    if(!isText(email) || !isText(password)) return next(new AppError(400,`Invalid Credential`))
    const findUser = await User.findOne({isDeleted:false,email}).select("+password")
    if(!findUser) return next(new AppError(400, `Invalid Credential`))
    if(!findUser.isConfirmed) return next(new AppError(400, `This email isn't confirm please confirm first !`))
    const check = await bcrypt.compare(password,findUser.password)
    if(!check) return next(new AppError(400, `Invalid Credential`))
    const token = await jwtSign({_id:findUser._id,role:findUser.role},process.env.SECRET_KEY,{expiresIn:"7d"})
    res.status(200).json({
        success : true ,
        data : {
            accessToken : token
        }
    })
})


exports.forgetPassword = catchAsync(async (req,res,next) => {
    const {email} = req.body 
    if(!isText(email)) return next(new AppError(404,'this email is not found'))
    const findUser = await User.findOne({isDeleted:false,email})
    if(!findUser) return next(new AppError(404,'this email is not found'))
    const resetToken = await crypto.randomBytes(32).toString("hex")
    findUser.resetToken = resetToken
    await findUser.save()
    const frontendUrl = process.env.FRONTEND_URL || "https://e-commerce-summer.vercel.app"
    const link = `${frontendUrl}/auth/reset-password/${resetToken}`
    try {
        await sendEmail(email,"Reset Password",template(link,findUser.name,"Reset Password"))
    } catch (err) {
        console.error("Reset email failed:",err.message)
        return next(new AppError(502,`We couldn't send the reset link to ${email}. Please try again in a moment.`))
    }
    res.status(200).json({
        success : true ,
        message : 'link sent to email'
    })
})


exports.resetPassword = catchAsync(async(req,res,next) => {
    const {token} = req.params 
    const {password} = req.body 
    if(!isText(token) || !isText(password)) return next(new AppError(400,`The rest Token is invalid or expired`))
    const findUser = await User.findOne({isDeleted:false,resetToken:token})
    if(!findUser) return next(new AppError(400,`The rest Token is invalid or expired`))
    if(shortPassword(password)) return next(new AppError(400,`password must be ${MIN_PASSWORD_LENGTH} char or more`))
    const hashPassword = await bcrypt.hash(password,+process.env.SALT_ROUNDS)
    findUser.password = hashPassword
    findUser.resetToken = undefined 
    await findUser.save()
    res.status(200).json({
        success : true ,
        message : "password is reset successfully"
    })
})

exports.getMe = catchAsync(async (req,res,next) => {
    // Return only the signed-in person's own profile fields. Password, the
    // confirmation OTP, the password-reset token and the deletion flags must
    // never travel to the browser.
    const user = req.user.toObject ? req.user.toObject() : {...req.user}
    delete user.password
    delete user.confirmOTP
    delete user.OTPExpired
    delete user.resetToken
    delete user.isDeleted
    delete user.deletedAt
    res.status(200).json({
        success : true ,
        data : user
    })
})
