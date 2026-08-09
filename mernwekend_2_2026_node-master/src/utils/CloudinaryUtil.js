const cloudinary = require("cloudinary").v2;
require("dotenv").config()
const uploadToCloudinary = async(path)=>{

    cloudinary.config({
        cloud_name:process.env.CLOUDINARY_BUKCET,
        api_key:process.env.CLOUDINARY_APIKEY,
        api_secret:process.env.CLOUDINARY_API_SECRET
    })

    return await cloudinary.uploader.upload(path)

}

module.exports = uploadToCloudinary