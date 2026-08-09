const router = require("express").Router();
const roleController = require("../controllers/RoleController");
const authMiddleware = require("../middleware/AuthMiddleware");
const authorizeRoles = require("../middleware/RoleMiddleware");

/**
 * POST /role/create
 * Create a new role document.
 * Access: admin only — role creation must be tightly controlled.
 */
router.post(
  "/create",
  authMiddleware,
  authorizeRoles("admin"),
  roleController.createRole
);

/**
 * GET /role/get
 * List all available roles.
 * Access: manager | admin
 */
router.get(
  "/get",
  authMiddleware,
  authorizeRoles("manager", "admin"),
  roleController.getAllRoles
);

module.exports = router;
