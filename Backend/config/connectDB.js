const mongoose = require("mongoose")
const chalk = require("chalk")

// Surface database outages to requests in 5 seconds instead of the
// default 10 seconds of silent buffering.
mongoose.set("bufferTimeoutMS", 5000)

// Reuse one connection across serverless invocations on Vercel
let cached = global.mongooseConnection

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

async function connectDB() {
    if (cached) return cached
    try {
        cached = await mongoose.connect(process.env.PRODUCTION_DATABASE, {
            serverSelectionTimeoutMS: 5000,
        })
        global.mongooseConnection = cached
        console.log(chalk.bgRed(`Database is connected successfully ✅ in ${cached.connection.name}`));
        try {
            await dropStaleIndexes()
        } catch (error) {
            console.error("Index check failed:", error.message)
        }
        return cached
    } catch (error) {
        cached = null
        console.error("Database connection failed:", error.message)
    }
}

module.exports = connectDB
