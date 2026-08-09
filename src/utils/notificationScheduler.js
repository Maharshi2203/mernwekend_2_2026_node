const cron = require("node-cron");
const User = require("../models/UserModel");

/**
 * Cron Job running every minute:
 * Checks users with notificationStatus "pending" and updates them to "sent"
 */
const initNotificationCron = () => {
  // Cron format '*/1 * * * *' runs every minute
  cron.schedule("*/1 * * * *", async () => {
    try {
      console.log(`\n⏰ [${new Date().toLocaleString()}] Checking pending notifications...`);

      const result = await User.updateMany(
        { notificationStatus: "pending" },
        { $set: { notificationStatus: "sent" } }
      );

      if (result.modifiedCount > 0) {
        console.log(`✅ Updated ${result.modifiedCount} user(s) notificationStatus from 'pending' to 'sent'.`);
      } else {
        console.log("ℹ️ No pending user notifications found.");
      }
    } catch (error) {
      console.error("❌ Error updating notification statuses:", error.message);
    }
  });

  console.log("Notification status update cron job scheduled (every minute).");
};

module.exports = { initNotificationCron };
