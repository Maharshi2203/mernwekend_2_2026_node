const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
require("dotenv").config();

const userSchema = require("../src/models/UserModel");

async function seedUser() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB");

    const email = "maharshi2203@gmail.com";
    const plainPassword = "220327@mA";

    // Check if user already exists
    const existing = await userSchema.findOne({ email });
    if (existing) {
      console.log("User already exists. Updating password...");
      const hashedPassword = bcrypt.hashSync(plainPassword, 10);
      await userSchema.findOneAndUpdate({ email }, { password: hashedPassword });
      console.log("Password updated successfully!");
    } else {
      const hashedPassword = bcrypt.hashSync(plainPassword, 10);
      const newUser = await userSchema.create({
        name: "Maharshi",
        email: email,
        password: hashedPassword,
      });
      console.log("User created successfully:", newUser);
    }

    await mongoose.disconnect();
    console.log("Done!");
  } catch (err) {
    console.error("Error:", err);
    process.exit(1);
  }
}

seedUser();
