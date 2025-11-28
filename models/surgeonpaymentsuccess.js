const mongoose = require("mongoose");

const surgeonPaymentSuccessSchema = new mongoose.Schema(
  {
    profile_id: {
      type: mongoose.Schema.Types.ObjectId,
    },
    amount: {
      type: Number,
      required: true,
    },
    orderId: {
      type: String,
      required: true,
    },
    paymentId: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      default: "paid",
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("surgeonPaymentSuccess", surgeonPaymentSuccessSchema);
