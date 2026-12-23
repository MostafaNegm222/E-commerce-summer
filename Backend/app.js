require("dotenv").config()
const express = require("express")
const morgan = require("morgan")
const cors = require("cors")
const productRouter = require("./routes/product.route")
const userRouter = require("./routes/user.route")
const authRouter = require("./routes/auth.route")
const uploadRouter = require("./routes/upload.route")
const globalError = require("./middlewares/globalError")
const securityHeaders = require("./middlewares/securityHeaders")
const sanitizeInput = require("./middlewares/sanitizeInput")
const { corsOrigin } = require("./utils/allowedOrigins")

const app = express()
app.set("query parser" , "extended")
// The API sits behind the host's proxy, so read the caller's address from the
// first X-Forwarded-For hop. Without this the rate limiter would see the proxy
// on every request and put all callers in one bucket.
app.set("trust proxy" , 1)
// Do not advertise the framework in every response.
app.disable("x-powered-by")

// A JSON body this API accepts is small; anything larger is not a request it
// should spend memory reading.
app.use(express.json({ limit: "100kb" }))
app.use(securityHeaders)
app.use(sanitizeInput)
app.use(morgan("dev"))
// Only the storefront and its previews may read this API from a browser; see
// utils/allowedOrigins.js for the list and the reasoning.
app.use(cors({
    origin: corsOrigin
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
