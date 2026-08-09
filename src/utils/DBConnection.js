const mongoose = require("mongoose");
require("dotenv").config();

const dbConnection = async () => {
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    console.error("❌ FATAL: MONGODB_URI environment variable is not set.");
    process.exit(1);
  }

  try {
    await mongoose.connect(mongoUri);
    console.log("✅ Database connected:", mongoUri.replace(/\/\/.*@/, "//***@")); // mask credentials if any
  } catch (err) {
    console.error("❌ Database connection failed:", err.message);
    process.exit(1);
  }
};

module.exports = dbConnection;