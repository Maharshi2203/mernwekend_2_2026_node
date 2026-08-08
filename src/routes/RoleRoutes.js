const router = require("express").Router()
const roleController = require("../controllers/RoleController")
const zodMiddleware = require("../middleware/ZodMiddleware")

router.post("/create",roleController.createRole)

router.get("/get",roleController.getAllRoles)
module.exports = router
