const cloudinary = require("cloudinary").v2;
require("dotenv").config()
const uploadToCloudinary = async(path)=>{

    cloudinary.config({
        cloud_name:"dsxes4hgu",
        api_key:"999567763961431",
        api_secret:"slmUZHXmOouVQpD-etkXUG2gDRM"
    })

    return await cloudinary.uploader.upload(path)

}

module.exports = uploadToCloudinary