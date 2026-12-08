const mongoose = require("mongoose")
const chalk = require("chalk")

// Let the driver's server-selection window finish before Mongoose gives up
// on a buffered query, so the real connection error is what surfaces.
mongoose.set("bufferTimeoutMS", 15000)

// Indexes left behind by earlier versions of the schema block writes: the
// users collection still carried a unique index on a `slug` field the schema
// dropped, so every signup after the first failed with E11000. Remove indexes
// whose fields are not part of the current schema; schema indexes are kept.
async function dropStaleIndexes() {
    const User = require("../models/user.model")
    const collection = User.collection
    const schemaFields = new Set(Object.keys(User.schema.paths))
    const indexes = await collection.indexes()
    for (const index of indexes) {
        if (index.name === "_id_") continue
        const isStale = Object.keys(index.key).some(field => !schemaFields.has(field))
        if (!isStale) continue
        await collection.dropIndex(index.name)
        console.log(chalk.bgYellow(`Dropped stale index ${index.name} on ${collection.collectionName}`))
    }
}

// On Vercel every cold start runs this module again and several invocations can
// arrive at once, so the connection promise is cached on globalThis: one
// connect per instance, shared by every request that instance serves, instead
// of a new pool per invocation.
async function connectDB() {
    if (global._mongooseConn) return global._mongooseConn

    global._mongooseConn = mongoose
        .connect(process.env.PRODUCTION_DATABASE, {
            maxPoolSize: 5,
            minPoolSize: 0,
            serverSelectionTimeoutMS: 10000,
            socketTimeoutMS: 45000,
        })
        .then(async (connection) => {
            console.log(chalk.bgRed(`Database is connected successfully ✅ in ${connection.connection.name}`))
            if (!global._indexesChecked) {
                global._indexesChecked = true
                try {
                    await dropStaleIndexes()
                } catch (error) {
                    console.error("Index check failed:", error.message)
                }
            }
            return connection
        })
        .catch((error) => {
            global._mongooseConn = null
            global._indexesChecked = false
            console.error("Database connection failed:", error.message)
            throw error
        })

    return global._mongooseConn
}

module.exports = connectDB
