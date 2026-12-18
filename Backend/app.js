require("dotenv").config()
const express = require("express")
const morgan = require("morgan")
const cors = require("cors")
const productRouter = require("./routes/product.route")
const userRouter = require("./routes/user.route")
const authRouter = require("./routes/auth.route")
const uploadRouter = require("./routes/upload.route")
const globalError = require("./middlewares/globalError")

const app = express()
app.set("query parser" , "extended")
// The API sits behind the host's proxy, so read the caller's address from the
// first X-Forwarded-For hop. Without this the rate limiter would see the proxy
// on every request and put all callers in one bucket.
app.set("trust proxy" , 1)

app.use(express.json())
app.use(morgan("dev"))
app.use(cors({
    origin: "*"
}))


app.get("/",(req,res) => {
    res.status(200).json({
        success : true ,
        message : "Welcome to server"
    })
})


app.use("/auth",authRouter)
app.use("/products",productRouter)
app.use("/users",userRouter)
app.use("/uploads",uploadRouter)


app.use((req,res) => {
    res.status(404).json({
        success :false ,
        message : "404 page not found"
    })
})

app.use(globalError)


module.exports = app
