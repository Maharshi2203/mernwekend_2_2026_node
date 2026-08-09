const userSchema = require("../models/UserModel");
const roleSchema = require("../models/RoleModel");
const mongoose = require("mongoose");
const mailsend = require("../utils/MailUtil");
const uploadToCloudinary = require("../utils/CloudinaryUtil");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
require("dotenv").config();

// ─────────────────────────────────────────────────────────────────────────────
// Helper: validate a MongoDB ObjectId string
// ─────────────────────────────────────────────────────────────────────────────
const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

// ─────────────────────────────────────────────────────────────────────────────
// GET /users   — ADMIN only
// Returns all users (no password field)
// ─────────────────────────────────────────────────────────────────────────────
const getUsers = async (req, res) => {
  try {
    const users = await userSchema
      .find()
      .populate("roleId", "name")
      .select("-password");

    res.status(200).json({
      success: true,
      message: "Users retrieved successfully",
      data: users,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error retrieving users",
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /user/profile   — Any authenticated user
// Returns the currently authenticated user's own profile
// ─────────────────────────────────────────────────────────────────────────────
const getProfile = async (req, res) => {
  try {
    // req.user is already populated and has password stripped by authMiddleware
    res.status(200).json({
      success: true,
      message: "Profile retrieved successfully",
      data: req.user,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error retrieving profile",
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /user/:id   — ADMIN or MANAGER
// Admin: can retrieve any user
// Manager: can retrieve any user (scoped queries can be added later)
// ─────────────────────────────────────────────────────────────────────────────
const getUserById = async (req, res) => {
  const { id } = req.params;

  // Validate MongoDB ObjectId to prevent CastError
  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID format",
    });
  }

  try {
    const foundUser = await userSchema
      .findById(id)
      .populate("roleId", "name")
      .select("-password");

    if (!foundUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User found",
      data: foundUser,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error retrieving user",
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// GET /userbyname?name=...   — ADMIN or MANAGER
// ─────────────────────────────────────────────────────────────────────────────
const searchUserByName = async (req, res) => {
  const { name } = req.query;

  if (!name) {
    return res.status(400).json({
      success: false,
      message: "Query parameter 'name' is required",
    });
  }

  try {
    const foundUsers = await userSchema
      .find({ name: name })
      .populate("roleId", "name")
      .select("-password");

    res.status(200).json({
      success: true,
      message: `Users found with name '${name}'`,
      data: foundUsers,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error searching for users",
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /user   — ADMIN only
// Creates a new user. Profile picture upload is optional.
// The roleId from req.body is accepted only if the requesting admin provides it.
// If not provided, defaults to the "user" role.
// ─────────────────────────────────────────────────────────────────────────────
const addUser = async (req, res) => {
  try {
    const plainPassword = req.body.password;

    if (!plainPassword) {
      return res.status(400).json({
        success: false,
        message: "Password is required",
      });
    }

    const hashedPassword = bcrypt.hashSync(plainPassword, 10);

    // Optional profile picture upload
    let profilePicUrl = null;
    if (req.file && req.file.path) {
      const cloudinaryRes = await uploadToCloudinary(req.file.path);
      profilePicUrl = cloudinaryRes.secure_url;
    }

    // If no roleId provided, default to "user" role
    let roleId = req.body.roleId;
    if (!roleId) {
      const userRole = await roleSchema.findOne({
        name: { $regex: /^user$/i },
      });
      if (userRole) roleId = userRole._id;
    }

    const savedUser = await userSchema.create({
      ...req.body,
      password: hashedPassword,
      profilePic: profilePicUrl,
      roleId: roleId,
    });

    // Send welcome email (non-blocking failure)
    try {
      await mailsend(
        req.body.email,
        "Welcome",
        `Hi ${req.body.name}, welcome to the portal`
      );
    } catch (mailErr) {
      // Email failure should not fail the user creation
    }

    // Remove password from response
    const userResponse = savedUser.toObject();
    delete userResponse.password;

    res.status(201).json({
      success: true,
      message: "User created successfully",
      data: userResponse,
    });
  } catch (err) {
    // Duplicate email
    if (err.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already in use",
      });
    }
    res.status(500).json({
      success: false,
      message: "Error creating user",
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// DELETE /user/:id   — ADMIN only
// ─────────────────────────────────────────────────────────────────────────────
const deleteUser = async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID format",
    });
  }

  // Prevent admin from deleting themselves
  if (id === req.user._id.toString()) {
    return res.status(400).json({
      success: false,
      message: "You cannot delete your own account",
    });
  }

  try {
    const deletedUser = await userSchema.findByIdAndDelete(id);

    if (!deletedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error deleting user",
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PUT /user/:id   — ADMIN only
// Updates user data. Strips roleId from body — use PATCH /user/:id/role instead.
// ─────────────────────────────────────────────────────────────────────────────
const updateUser = async (req, res) => {
  const { id } = req.params;

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID format",
    });
  }

  try {
    // Strip fields that must not be updated via this endpoint
    const { roleId, password, ...safeBody } = req.body;

    // If password is being updated, hash it
    let updateData = { ...safeBody };
    if (password) {
      updateData.password = bcrypt.hashSync(password, 10);
    }

    const updatedUser = await userSchema
      .findByIdAndUpdate(id, updateData, { returnDocument: "after" })
      .populate("roleId", "name")
      .select("-password");

    if (!updatedUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: updatedUser,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error updating user",
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// PATCH /user/:id/role   — ADMIN only
// Updates only the role of a specific user.
// ─────────────────────────────────────────────────────────────────────────────
const updateUserRole = async (req, res) => {
  const { id } = req.params;
  const { role } = req.body; // expected: "user" | "manager" | "admin"

  if (!isValidObjectId(id)) {
    return res.status(400).json({
      success: false,
      message: "Invalid user ID format",
    });
  }

  if (!role) {
    return res.status(400).json({
      success: false,
      message: "Role is required in request body",
    });
  }

  // Validate role value
  const allowedRoles = ["user", "manager", "admin"];
  const normalizedRole = role.toLowerCase();
  if (!allowedRoles.includes(normalizedRole)) {
    return res.status(400).json({
      success: false,
      message: `Invalid role. Allowed roles: ${allowedRoles.join(", ")}`,
    });
  }

  try {
    // Find the role document in the roles collection
    const roleDoc = await roleSchema.findOne({
      name: { $regex: new RegExp(`^${normalizedRole}$`, "i") },
    });

    if (!roleDoc) {
      return res.status(404).json({
        success: false,
        message: `Role '${normalizedRole}' not found in database. Run the seed script first.`,
      });
    }

    const targetUser = await userSchema.findById(id);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    // Prevent admin from removing their own admin role
    if (
      id === req.user._id.toString() &&
      normalizedRole !== "admin"
    ) {
      return res.status(400).json({
        success: false,
        message: "You cannot change your own role",
      });
    }

    const updatedUser = await userSchema
      .findByIdAndUpdate(id, { roleId: roleDoc._id }, { returnDocument: "after" })
      .populate("roleId", "name")
      .select("-password");

    res.status(200).json({
      success: true,
      message: `User role updated to '${normalizedRole}'`,
      data: updatedUser,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Error updating user role",
    });
  }
};

// ─────────────────────────────────────────────────────────────────────────────
// POST /user/login   — Public
// ─────────────────────────────────────────────────────────────────────────────
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    // Find user and populate role (needed for login response)
    const foundUser = await userSchema
      .findOne({ email })
      .populate("roleId", "name");

    if (!foundUser) {
      return res.status(404).json({
        success: false,
        message: "Email not found. Please register first.",
      });
    }

    // Compare passwords
    const isPasswordValid = bcrypt.compareSync(password, foundUser.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }

    // Generate JWT — minimal payload: only user ID
    const token = jwt.sign(
      { id: foundUser._id },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // Return structured response — NEVER include password
    res.status(200).json({
      success: true,
      message: "Login successful",
      token: token,
      user: {
        id: foundUser._id,
        name: foundUser.name,
        email: foundUser.email,
        role: foundUser.roleId?.name || null,
      },
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: "Login failed due to a server error",
    });
  }
};

module.exports = {
  getUsers,
  getProfile,
  getUserById,
  searchUserByName,
  addUser,
  deleteUser,
  updateUser,
  updateUserRole,
  loginUser,
};
