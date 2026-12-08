const app = require("../app");
const connectDB = require("../config/connectDB");
const {setServers} = require("dns/promises")

// Start the connection as soon as the instance boots, so a cold start has
// already begun connecting before the first request arrives. A failure here is
// not fatal: the handler below retries.
connectDB().catch(() => {})

// A cold start can lose its first connection attempt to driver and DNS warm-up,
// so the request path gets one retry before it gives up.
async function ensureConnection() {
    try {
        return await connectDB()
    } catch (error) {
        await new Promise(resolve => setTimeout(resolve, 800))
        return connectDB()
    }
}

// Every request awaits the cached connection first, so a serverless invocation
// never starts a query before the instance has a pool to run it on.
const handler = async (req, res) => {
    try {
        await ensureConnection()
    } catch (error) {
        return res.status(503).json({
            success : false ,
            message : "Database is unavailable right now" ,
            error : error.message
        })
    }
    return app(req, res)
}

if (process.env.NODE_ENV !== "production") {
    const chalk = require("chalk")
    setServers(["8.8.8.8","8.8.4.4"])
    const port = process.env.PORT || 5000

    app.listen(port,() => {
        console.log(chalk.bgBlue(`Server is running at port ${port}`));
    })
}

module.exports = handler
