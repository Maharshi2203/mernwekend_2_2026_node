const zodMiddleware = (schema)=>(req,res,next)=>{

    try{
        schema.parse(req.body) //if both match
        next()
    }
    catch(err){
        console.error("Validation error:", err);
        res.status(400).json({
            message:"validation error",
            error: err.errors || err.message || err
        })
    }

}
module.exports = zodMiddleware
