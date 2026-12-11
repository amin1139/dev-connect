const mongoose = require("mongoose");
const connectionURL = process.env.DB_CONNECTION

const connectDb = async () =>{
    await mongoose.connect(connectionURL)
}

module.exports = connectDb;