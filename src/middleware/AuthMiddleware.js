const jwt = require("jsonwebtoken");
const User = require("../models/UserModel");
require("../models/RoleModel"); // register 'roles' schema so populate() works
require("dotenv").config();

/**
 * authMiddleware
 *
 * Responsibility: AUTHENTICATION ONLY.
 *
 * 1. Reads Authorization header — expects "Bearer <token>"
 * 2. Verifies JWT signature and expiration
 * 3. Extracts user ID from decoded payload
 * 4. Queries the database to confirm the user still exists
 * 5. Attaches the current database user (with populated roleId) to req.user
 * 6. Calls next() — authorization is handled separately by authorizeRoles()
 *
 * Does NOT check roles. Use authorizeRoles() in RoleMiddleware after this.
 */
const authMiddleware = async (req, res, next) => {
  try {
    let authHeader = req.headers.authorization;

    // ── 1. Check Authorization header presence ──────────────────────────────
    if (!authHeader) {
      return res.status(401).json({
        success: false,
        message: "Authentication token is required",
      });
    }

    // ── 2. Validate Bearer format ───────────────────────────────────────────
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({
        success: false,
        message: "Invalid authorization header format. Expected: Bearer <token>",
      });
    }

    const token = authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Token is missing after Bearer",
      });
    }

    // ── 3. Verify JWT (signature + expiration) ──────────────────────────────
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtErr) {
      if (jwtErr.name === "TokenExpiredError") {
        return res.status(401).json({
          success: false,
          message: "Token has expired. Please log in again.",
        });
      }
      // JsonWebTokenError, NotBeforeError, etc.
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    }

    // ── 4. Validate decoded payload has user ID ─────────────────────────────
    const userId = decoded.id;
    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Invalid token payload",
      });
    }

    // ── 5. Fetch user from database (source of truth for role) ─────────────
    // populate("roleId", "name") fetches the role document so authorizeRoles
    // can read req.user.roleId.name
    const foundUser = await User.findById(userId)
      .populate("roleId", "name")
      .select("-password"); // never attach password hash to req.user

    if (!foundUser) {
      return res.status(401).json({
        success: false,
        message: "User no longer exists",
      });
    }

    // ── 6. Attach database user to request ──────────────────────────────────
    req.user = foundUser;

    next();
  } catch (err) {
    // Unexpected errors (DB failure, etc.) — do not expose details
    return res.status(500).json({
      success: false,
      message: "Authentication failed due to a server error",
    });
  }
};

module.exports = authMiddleware;