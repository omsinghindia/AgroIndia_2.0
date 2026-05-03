"use strict";

const twilio = require("twilio");

let cached;

/**
 * Twilio client from env (never hardcode credentials — GitHub blocks pushes that contain them).
 * Set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in server/.env
 */
function getTwilioClient() {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !token) return null;
  if (!cached) cached = twilio(sid, token);
  return cached;
}

module.exports = { getTwilioClient };
