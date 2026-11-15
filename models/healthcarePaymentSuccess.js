const mongoose = require("mongoose");

const healthcarePaymentSuccessSchema = new mongoose.Schema(
  {
    healthcare_id: {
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
      default: "paid",   // always paid
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("healthcarePaymentSuccess", healthcarePaymentSuccessSchema);
