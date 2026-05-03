/**
 * Creates or updates default admin (admin / admin123).
 * Run from server folder with MONGODB_URI set (or omit for local mongodb://127.0.0.1:27017/growfarm).
 *
 *   $env:MONGODB_URI="mongodb+srv://..."
 *   node scripts/seedAdmin.js
 */
const mongoose = require("mongoose");
const crypto = require("crypto");
const admin_details = require("../models/admin_details");

const URI =
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/growfarm";

const USERNAME = "admin";
const PLAIN_PASSWORD = "admin123";

async function run() {
  await mongoose.connect(URI);
  const hash = crypto.createHash("sha256").update(PLAIN_PASSWORD).digest("hex");
  await admin_details.findOneAndUpdate(
    { Username: USERNAME },
    { Username: USERNAME, Password: hash },
    { upsert: true, new: true }
  );
  console.log(`OK: admin user ready — Username "${USERNAME}" / password "${PLAIN_PASSWORD}"`);
  console.log(`Collection: "${admin_details.collection.name}" in DB from your URI`);
  await mongoose.disconnect();
}

run().catch((e) => {
  console.error(e);
  process.exit(1);
});
