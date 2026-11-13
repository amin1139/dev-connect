const mongoose = require("mongoose");
const connectionURL = "mongodb+srv://aminansari135790_db_user:GlMsuOEe9ilhh8es@cluster0.rcm4yr9.mongodb.net/devConnect"

const connectDb = async () =>{
    await mongoose.connect(connectionURL)
}

module.exports = connectDb;