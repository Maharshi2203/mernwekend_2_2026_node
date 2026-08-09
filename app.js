require("dotenv").config();

// ─────────────────────────────────────────────────────────────────────────────
// STARTUP: Environment variable validation
// Fail immediately if critical secrets are missing — never start with defaults.
// ─────────────────────────────────────────────────────────────────────────────
const REQUIRED_ENV_VARS = ["JWT_SECRET", "MONGODB_URI"];

const missingVars = REQUIRED_ENV_VARS.filter((key) => !process.env[key]);
if (missingVars.length > 0) {
  console.error(
    `❌ FATAL: Missing required environment variables: ${missingVars.join(", ")}\n` +
    `   Copy .env.example to .env and fill in the values.`
  );
  process.exit(1);
}

if (process.env.JWT_SECRET.length < 16) {
  console.warn(
    "WARNING: JWT_SECRET is very short. Use a long, random string (32+ characters) in production."
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Express app setup
// ─────────────────────────────────────────────────────────────────────────────
const express = require("express");
const app = express();

// Connect to MongoDB
const dbConnection = require("./src/utils/DBConnection");
const { initBackupCron } = require("./src/utils/backupScheduler");
const { initNotificationCron } = require("./src/utils/notificationScheduler");

dbConnection().then(() => {
  // Initialize Daily 2 PM Database Backup Cron Job
  initBackupCron();
  // Initialize Every Minute Notification Status Update Cron Job
  initNotificationCron();
});

// Parse incoming JSON bodies
app.use(express.json());

// ─────────────────────────────────────────────────────────────────────────────
// Routes
// ─────────────────────────────────────────────────────────────────────────────
const userRoutes = require("./src/routes/UserRoutes");
app.use(userRoutes);

const roleRoutes = require("./src/routes/RoleRoutes");
app.use("/role", roleRoutes);

// ─────────────────────────────────────────────────────────────────────────────
// Start server
// ─────────────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(` Server started on port ${PORT}`);
});
