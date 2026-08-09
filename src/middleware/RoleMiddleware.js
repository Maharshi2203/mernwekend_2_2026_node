/**
 * RoleMiddleware — authorizeRoles(...allowedRoles)
 *
 * Responsibility: AUTHORIZATION ONLY.
 *
 * Must be used AFTER authMiddleware, which populates req.user.
 *
 * Usage:
 *   router.get("/users",    authMiddleware, authorizeRoles("admin"),            getUsers)
 *   router.get("/reports",  authMiddleware, authorizeRoles("manager", "admin"), getReports)
 *   router.get("/profile",  authMiddleware,                                     getProfile)
 *
 * Role comparison is case-insensitive to handle legacy DB values like "ADMIN".
 * However, invalid/unrecognised roles are always rejected — no partial matching.
 *
 * Supported role values (lowercase canonical):
 *   "user" | "manager" | "admin"
 */
const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    // ── 1. Confirm authentication already ran ──────────────────────────────
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    // ── 2. Read current role from populated database user ──────────────────
    // req.user.roleId is populated by authMiddleware: { _id, name }
    const currentRole = req.user.roleId?.name;

    if (!currentRole) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
    }

    // ── 3. Normalize both sides to lowercase for safe comparison ───────────
    const normalizedUserRole = currentRole.toLowerCase();
    const normalizedAllowedRoles = allowedRoles.map((r) => r.toLowerCase());

    // ── 4. Strict inclusion check — no partial matching ────────────────────
    if (!normalizedAllowedRoles.includes(normalizedUserRole)) {
      return res.status(403).json({
        success: false,
        message: "You do not have permission to access this resource",
      });
    }

    // ── 5. Role authorized — proceed to controller ─────────────────────────
    next();
  };
};

module.exports = authorizeRoles;
