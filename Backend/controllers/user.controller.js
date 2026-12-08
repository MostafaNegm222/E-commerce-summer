const User = require("../models/user.model")
const ApiFeatures = require("../utils/ApiFeatures")
const AppError = require("../utils/AppError")
const catchAsync = require("../utils/catchAsync")


exports.getAllUsers = catchAsync(async (req,res,next) => {        
        let features = new ApiFeatures(User.find({isDeleted : false}),req.query).filter().fields().sort().search().pagination()
        const users = await features.query.lean()
        const usersCount = await User.countDocuments({isDeleted:false,...features.filterQuery,...features.searchQuery})
        // Strip account secrets before the list leaves the API.
        const safeUsers = users.map(({resetToken, confirmOTP, OTPExpired, isDeleted, deletedAt, ...rest}) => rest)
        res.status(200).json({
            success :true ,
            usersCount ,
            results : safeUsers.length,
            data : safeUsers
        })
})

exports.getDeletedUsers = catchAsync(async (req,res,next) => {
    const users = await User.find({isDeleted : true}).select("+isDeleted +deletedAt")
        res.status(200).json({
            success :true ,
            userCount : users.length ,
            data : users 
    })
})




exports.getOneUser = catchAsync(async (req,res,next) => {
    const user = await User.findOne({isDeleted:false,_id:req.params.id})
    if(!user) return next(new AppError(404,`No User found with this id ${req.params.id}`))
    res.status(200).json({
        success : true ,
        data : user
    })
})



exports.createUser = catchAsync(async (req,res,next) => {
    const user = await User.create(req.body)
    // The document we just created still carries the hashed password and the
    // reset fields, and this route is open to anyone, so trim the response.
    const { password, resetToken, confirmOTP, OTPExpired, isDeleted, deletedAt, ...safeUser } = user.toObject()
    res.status(201).json({
        success :true ,
        data : safeUser
    })
})

exports.updateUser = catchAsync(async (req,res,next) => {
    const user = await User.findOneAndUpdate({_id:req.params.id,isDeleted:false},
                                                    {...req.body},
                                                    {returnDocument:"after",runValidators:true})
    if(!user) return next(new AppError(404,`No user found with this id ${req.params.id}`))
    res.status(200).json({
        success : true ,
        data : user
    })
})

exports.softDeleteUser = catchAsync(async (req,res,next) => {
    const user = await User.findOneAndUpdate({_id:req.params.id,isDeleted:false},{isDeleted:true,deletedAt:new Date()})
    if(!user) return next(new AppError(404,`No user found with this id ${req.params.id}`))
    res.status(200).json({
        success : true ,
        message : `user is deleted successfully`
    })
})

exports.DeleteUser = catchAsync(async (req,res,next) => {
    const user = await User.findByIdAndDelete(req.params.id)
    if(!user) return next(new AppError(404,`No user found with this id ${req.params.id}`))
    res.status(204).send()
})
