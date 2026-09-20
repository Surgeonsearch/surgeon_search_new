require('dotenv').config();
const Razorpay = require("razorpay");

const key_id = process.env.RAZORPAY_KEY_ID || "";
const key_secret = process.env.RAZORPAY_KEY_SECRET || "";

if (!key_id || !key_secret) {
  console.warn("⚠️ Warning: RAZORPAY_KEY_ID or RAZORPAY_KEY_SECRET is not set in environment variables!");
}

const razorpay = new Razorpay({
  key_id,
  key_secret,
});

razorpay.key_id = key_id;
razorpay.key_secret = key_secret;

module.exports = razorpay;
module.exports.key_id = key_id;
module.exports.key_secret = key_secret;
