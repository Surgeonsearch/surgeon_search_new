require('dotenv').config();
const Razorpay = require("razorpay");

const key_id = process.env.RAZORPAY_KEY_ID || "rzp_live_TeE1OMffqcnQCD";
const key_secret = process.env.RAZORPAY_KEY_SECRET || "Fob01OaXH8QG728fKLF51A28";

const razorpay = new Razorpay({
  key_id,
  key_secret,
});

razorpay.key_id = key_id;
razorpay.key_secret = key_secret;

module.exports = razorpay;
module.exports.key_id = key_id;
module.exports.key_secret = key_secret;
