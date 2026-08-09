const cron = require("node-cron");
const mongoose = require("mongoose");
const fs = require("fs");
const path = require("path");
const archiver = require("archiver");

/**
 * Perform Database Backup and create a zip file.
 */
const performBackup = async () => {
  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
  const backupDir = path.join(__dirname, "../../backups");
  const tempJsonDir = path.join(backupDir, `temp_${timestamp}`);
  const zipFilePath = path.join(backupDir, `db_backup_${timestamp}.zip`);

  try {
    console.log(`\n⏳ [${new Date().toLocaleString()}] Starting database backup...`);

    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }
    fs.mkdirSync(tempJsonDir, { recursive: true });

    // Fetch all collections and export their documents to JSON files
    const collections = await mongoose.connection.db.listCollections().toArray();

    for (const col of collections) {
      const collectionName = col.name;
      const docs = await mongoose.connection.db.collection(collectionName).find({}).toArray();
      const filePath = path.join(tempJsonDir, `${collectionName}.json`);
      fs.writeFileSync(filePath, JSON.stringify(docs, null, 2));
    }

    // Zip the exported JSON directory
    await new Promise((resolve, reject) => {
      const output = fs.createWriteStream(zipFilePath);
      const archive = archiver.create ? archiver.create("zip", { zlib: { level: 9 } }) : new archiver.ZipArchive({ zlib: { level: 9 } });

      output.on("close", () => {
        console.log(`📦 Backup archived successfully! Size: ${(archive.pointer() / 1024).toFixed(2)} KB`);
        console.log(`📁 File created at: ${zipFilePath}`);
        resolve();
      });

      archive.on("error", (err) => reject(err));
      archive.pipe(output);
      archive.directory(tempJsonDir, false);
      archive.finalize();
    });

    // Cleanup temporary JSON folder after archiving
    fs.rmSync(tempJsonDir, { recursive: true, force: true });
    console.log("✅ Backup completed successfully!\n");

  } catch (error) {
    console.error("❌ Error during database backup:", error);
    if (fs.existsSync(tempJsonDir)) {
      fs.rmSync(tempJsonDir, { recursive: true, force: true });
    }
  }
};

/**
 * Initialize Cron Job to run every day at 2:00 PM (14:00)
 */
const initBackupCron = () => {
  // Cron format: Minute Hour DayOfMonth Month DayOfWeek
  // '0 14 * * *' runs at 14:00 (2 PM) every day
  cron.schedule("0 14 * * *", () => {
    performBackup();
  });

  console.log("⏰ Backup cron job scheduled: Every day at 2:00 PM (14:00).");
};

module.exports = { initBackupCron, performBackup };
