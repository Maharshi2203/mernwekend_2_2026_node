/**
 * @deprecated AdminMiddleware is no longer used.
 *
 * It has been replaced by the cleaner, separated middleware pattern:
 *
 *   authMiddleware + authorizeRoles("admin")
 *
 * Example:
 *   const authMiddleware  = require("./AuthMiddleware");
 *   const authorizeRoles  = require("./RoleMiddleware");
 *
 *   router.get("/admin-resource", authMiddleware, authorizeRoles("admin"), controller);
 *
 * This file is kept to avoid breaking any import that may still reference it,
 * but it will throw an error at runtime to force migration.
 */
module.exports = () => {
  throw new Error(
    "AdminMiddleware is deprecated. Use authMiddleware + authorizeRoles('admin') from RoleMiddleware instead."
  );
};
