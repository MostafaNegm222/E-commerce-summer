const app = require("../app");
const connectDB = require("../config/connectDB");
const {setServers} = require("dns/promises")

// Every request awaits the cached connection first, so a serverless invocation
// never starts a query before the instance has a pool to run it on.
const handler = async (req, res) => {
    try {
        await connectDB()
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

    connectDB()
    app.listen(port,() => {
        console.log(chalk.bgBlue(`Server is running at port ${port}`));
    })
}

module.exports = handler
