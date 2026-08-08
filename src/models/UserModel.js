const mongoose = require("mongoose")
const Schema = mongoose.Schema

const userSchema = new Schema({

    name:{
        type:String
    },
    age:{
        type:Number
    },
    email:{
        type:String,
        unique:true,
        required:true,
        sparse:true
    },
    password:{
        type:String
    },
    bloodGroup:{
        type:String,
        enum:["A+","A-","B+","B-","O+","O-"]
    },
    hobbies:[{
        type:String,
    }],

    roleId:{
        type:Schema.Types.ObjectId,
        ref:"roles"

    },
    profilePic:{
        type:String
    }
})

module.exports = mongoose.model("users",userSchema)

