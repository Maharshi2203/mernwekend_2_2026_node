const router = require("express").Router()
const userController = require("../controllers/UserController")
const testMiddleware = require("../middleware/TestMiddleware")
const zodMiddleware = require("../middleware/ZodMiddleware")
const UserValidationSchema = require("../validationschemas/UserValidaationSchema")
const upload = require("../middleware/UploadMiddleware")
const authMiddleware = require("../middleware/AuthMiddleware")
const uploadProfilePic = (req, res, next) => {
    upload.single("profilepic")(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                message: "Invalid file upload request",
                error: err.message,
                hint: "In Postman use Body > form-data, file key name profilepic, and do not manually set Content-Type."
            })
        }
        next()
    })
}
//router.get("/users",(req,res)=>{}) <<-- (req,res) -->controller
router.get("/users",userController.getUsers)
router.get("/user/:id",userController.getUserById)
router.get("/userbyname",userController.searchUserByName)

//localhost:3000/user
//router.post("/user",testMiddleware("user"),userController.addUser)
//router.post("/user",zodMiddleware(UserValidationSchema),userController.addUser)
router.post("/user",uploadProfilePic,userController.addUser)
router.delete("/user/:id",userController.deleteUser)
router.put("/user/:id",userController.updateUser)
router.post("/user/login",userController.loginUser)
module.exports = router