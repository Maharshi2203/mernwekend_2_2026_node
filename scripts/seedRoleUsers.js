const mongoose = require("mongoose")
const bcrypt = require("bcrypt")
const roleSchema = require("../src/models/RoleModel")
const userSchema = require("../src/models/UserModel")
require("dotenv").config()

const seedRoleUsers = async () => {
  const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/node_weekend_2_2026"

  await mongoose.connect(mongoUri)

  const adminRole = await roleSchema.findOneAndUpdate(
    { name: "ADMIN" },
    { name: "ADMIN" },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  )

  const managerRole = await roleSchema.findOneAndUpdate(
    { name: "manager" },
    { name: "manager" },
    { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
  )

  const users = [
    {
      name: "Admin User",
      age: 30,
      email: "admin@example.com",
      password: "Admin@1234",
      bloodGroup: "O+",
      hobbies: ["reading"],
      roleId: adminRole._id
    },
    {
      name: "Manager User",
      age: 28,
      email: "manager@example.com",
      password: "Manager@1234",
      bloodGroup: "B+",
      hobbies: ["planning"],
      roleId: managerRole._id
    }
  ]

  for (const user of users) {
    await userSchema.findOneAndUpdate(
      { email: user.email },
      {
        ...user,
        password: bcrypt.hashSync(user.password, 10)
      },
      { upsert: true, returnDocument: "after", setDefaultsOnInsert: true }
    )
  }

  await mongoose.disconnect()
  console.log("Created admin@example.com and manager@example.com")
}

seedRoleUsers().catch(async (err) => {
  console.error(err)
  await mongoose.disconnect()
  process.exit(1)
})
