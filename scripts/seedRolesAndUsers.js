/**
 * Seed Script — scripts/seedRolesAndUsers.js
 *
 * Creates the three canonical roles and two privileged users.
 * Safe to run multiple times (idempotent).
 *
 * Roles created (lowercase, canonical):
 *   user | manager | admin
 *
 * Users created:
 *   Admin User   → adminuser@yopmail.com   (or ADMIN_SEED_EMAIL env var)
 *   Manager User → manageruser@yopmail.com (or MANAGER_SEED_EMAIL env var)
 *
 * Usage:
 *   npm run seed
 *   node scripts/seedRolesAndUsers.js
 *
 * Environment variables (optional — defaults shown below):
 *   ADMIN_SEED_EMAIL=adminuser@yopmail.com
 *   ADMIN_SEED_PASSWORD=Admin@123
 *   MANAGER_SEED_EMAIL=manageruser@yopmail.com
 *   MANAGER_SEED_PASSWORD=Manager@123
 */

const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config();

const User = require("../src/models/UserModel");
const Role = require("../src/models/RoleModel");

async function seed() {
  const mongoUri = process.env.MONGODB_URI;
  if (!mongoUri) {
    console.error("❌ MONGODB_URI is not set in .env");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("✅ Connected to MongoDB\n");

    // ── Step 1: Upsert canonical roles (all lowercase) ────────────────────
    console.log("── Creating / verifying roles ──────────────────────────────");
    const roleNames = ["user", "manager", "admin"];
    const roleDocs = {};

    for (const name of roleNames) {
      // findOneAndUpdate with $regex so "ADMIN" and "admin" both match
      // and get normalized to lowercase
      const existing = await Role.findOne({ name: { $regex: new RegExp(`^${name}$`, "i") } });

      let roleDoc;
      if (existing) {
        // Normalize casing to lowercase if it differs
        if (existing.name !== name) {
          existing.name = name;
          await existing.save();
          console.log(`  ✅ Normalized role '${existing.name}' → '${name}'`);
        } else {
          console.log(`  ℹ️  Role '${name}' already exists → ${existing._id}`);
        }
        roleDoc = existing;
      } else {
        roleDoc = await Role.create({ name });
        console.log(`  ✅ Created role '${name}' → ${roleDoc._id}`);
      }

      roleDocs[name] = roleDoc;
    }

    // ── Step 2: Create / update ADMIN user ────────────────────────────────
    console.log("\n── Admin user ──────────────────────────────────────────────");
    const adminEmail    = process.env.ADMIN_SEED_EMAIL    || "adminuser@yopmail.com";
    const adminPassword = process.env.ADMIN_SEED_PASSWORD || "Admin@123";

    const hashedAdminPass = bcrypt.hashSync(adminPassword, 10);
    const existingAdmin = await User.findOne({ email: adminEmail });

    if (!existingAdmin) {
      await User.create({
        name: "Admin User",
        email: adminEmail,
        password: hashedAdminPass,
        roleId: roleDocs["admin"]._id,
      });
      console.log("  ✅ Created ADMIN user");
    } else {
      await User.findOneAndUpdate(
        { email: adminEmail },
        { password: hashedAdminPass, roleId: roleDocs["admin"]._id }
      );
      console.log("  ℹ️  ADMIN user already exists — password & role updated");
    }
    console.log(`  Email   : ${adminEmail}`);
    console.log(`  Password: ${adminPassword}`);
    console.log(`  RoleId  : ${roleDocs["admin"]._id}`);

    // ── Step 3: Create / update MANAGER user ─────────────────────────────
    console.log("\n── Manager user ────────────────────────────────────────────");
    const managerEmail    = process.env.MANAGER_SEED_EMAIL    || "manageruser@yopmail.com";
    const managerPassword = process.env.MANAGER_SEED_PASSWORD || "Manager@123";

    const hashedManagerPass = bcrypt.hashSync(managerPassword, 10);
    const existingManager = await User.findOne({ email: managerEmail });

    if (!existingManager) {
      await User.create({
        name: "Manager User",
        email: managerEmail,
        password: hashedManagerPass,
        roleId: roleDocs["manager"]._id,
      });
      console.log("  ✅ Created MANAGER user");
    } else {
      await User.findOneAndUpdate(
        { email: managerEmail },
        { password: hashedManagerPass, roleId: roleDocs["manager"]._id }
      );
      console.log("  ℹ️  MANAGER user already exists — password & role updated");
    }
    console.log(`  Email   : ${managerEmail}`);
    console.log(`  Password: ${managerPassword}`);
    console.log(`  RoleId  : ${roleDocs["manager"]._id}`);

    // ── Step 4: Create / update REGULAR user ─────────────────────────────
    console.log("\n── Regular user ────────────────────────────────────────────");
    const regularEmail    = "maharshi2203@gmail.com";
    const regularPassword = "220327@mA";

    const hashedRegularPass = bcrypt.hashSync(regularPassword, 10);
    const existingRegular = await User.findOne({ email: regularEmail });

    if (!existingRegular) {
      await User.create({
        name: "Regular User",
        email: regularEmail,
        password: hashedRegularPass,
        roleId: roleDocs["user"]._id,
        age: 21,
        bloodGroup: "A+"
      });
      console.log("  ✅ Created REGULAR user");
    } else {
      await User.findOneAndUpdate(
        { email: regularEmail },
        { password: hashedRegularPass, roleId: roleDocs["user"]._id }
      );
      console.log("  ℹ️  REGULAR user already exists — password & role updated");
    }
    console.log(`  Email   : ${regularEmail}`);
    console.log(`  Password: ${regularPassword}`);
    console.log(`  RoleId  : ${roleDocs["user"]._id}`);

    console.log("\n🎉 Seeding complete!\n");
    await mongoose.disconnect();
  } catch (err) {
    console.error("❌ Seeding failed:", err.message);
    await mongoose.disconnect();
    process.exit(1);
  }
}

seed();
