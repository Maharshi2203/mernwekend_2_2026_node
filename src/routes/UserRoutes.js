const router = require("express").Router();
const userController = require("../controllers/UserController");
const upload = require("../middleware/UploadMiddleware");
const authMiddleware = require("../middleware/AuthMiddleware");
const authorizeRoles = require("../middleware/RoleMiddleware");

const path = require("path");

// ─────────────────────────────────────────────────────────────────────────────
// PUBLIC ROUTES  (no authentication required)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * GET /
 * Interactive API dashboard and security test suite
 */
router.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../views/test_console.html"));
});

/**
 * POST /user/login
 * Public — anyone can log in
 * MUST be declared before POST /user to avoid multer conflict
 */
router.post("/user/login", userController.loginUser);

// ─────────────────────────────────────────────────────────────────────────────
// AUTHENTICATED ROUTES  (any valid JWT — user, manager, or admin)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * GET /user/profile
 * Returns the currently authenticated user's own profile.
 * Access: user | manager | admin
 * MUST be before GET /user/:id to avoid Express routing conflict
 */
router.get(
  "/user/profile",
  authMiddleware,
  userController.getProfile
);

// ─────────────────────────────────────────────────────────────────────────────
// MANAGER + ADMIN ROUTES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * GET /user/:id
 * Retrieve a specific user by ID.
 * Access: manager | admin
 */
router.get(
  "/user/:id",
  authMiddleware,
  authorizeRoles("manager", "admin"),
  userController.getUserById
);

/**
 * GET /userbyname?name=...
 * Search users by name.
 * Access: manager | admin
 */
router.get(
  "/userbyname",
  authMiddleware,
  authorizeRoles("manager", "admin"),
  userController.searchUserByName
);

// ─────────────────────────────────────────────────────────────────────────────
// ADMIN-ONLY ROUTES
// ─────────────────────────────────────────────────────────────────────────────

/**
 * GET /users
 * List all users.
 * Access: admin only
 */
router.get(
  "/users",
  authMiddleware,
  authorizeRoles("admin"),
  userController.getUsers
);

/**
 * POST /user
 * Create a new user (admin-initiated, not self-registration).
 * Profile picture upload is optional.
 * Access: admin only
 */
router.post(
  "/user",
  authMiddleware,
  authorizeRoles("admin"),
  upload.single("profilepic"),
  userController.addUser
);

/**
 * PUT /user/:id
 * Update user data (name, age, email, etc.).
 * roleId updates are blocked — use PATCH /user/:id/role instead.
 * Access: admin only
 */
router.put(
  "/user/:id",
  authMiddleware,
  authorizeRoles("admin"),
  userController.updateUser
);

/**
 * DELETE /user/:id
 * Delete a user. Admin cannot delete their own account.
 * Access: admin only
 */
router.delete(
  "/user/:id",
  authMiddleware,
  authorizeRoles("admin"),
  userController.deleteUser
);

/**
 * PATCH /user/:id/role
 * Change a user's role. Admin cannot change their own role.
 * Access: admin only
 */
router.patch(
  "/user/:id/role",
  authMiddleware,
  authorizeRoles("admin"),
  userController.updateUserRole
);

module.exports = router;