const mongoose = require("mongoose")


//udf
const dbConnection = ()=>{

    //127.0.0.1 -->localhost
    const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/node_weekend_2_2026"

    mongoose.connect(mongoUri).then(()=>{
        console.log("database connected..")
    }).catch((err)=>{
        console.log("error in database connection")
        console.log("Make sure MongoDB is running locally or set MONGODB_URI in .env")
        console.log(err.message)
    })

}
module.exports = dbConnection
