const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullname: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    password: {
      type: String,
      required: true,
    },
    mobilenumber: {
      type: String,
    },
    type: {
      type: String,
      enum: ["Healthcare Organizations", "Surgeon", "Admin"],
      required: true,
    },
    token: {
      type: String,
      required: true,
    },
    otp: {
      type: String,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    // // 1-month free trial (default: true for new signups)
    // 7-day free trial (duration is measured from account creation)
    freetrail1month: {
      type: Boolean,
      default: true,
    },
    // Backward-compatibility alias
    freetrail2month: {
      type: Boolean,
      default: true,
    },
    // Yearly subscription lifecycle
    isSubscribed: {
      type: Boolean,
      default: false,
    },
    subscriptionStartDate: {
      type: Date,
    },
    subscriptionEndDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("sign_up", userSchema);
