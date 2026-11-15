const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
     healthcare_id: {
          type: mongoose.Schema.Types.ObjectId,
        },
            profile_id: {
              type: mongoose.Schema.Types.ObjectId,
            },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "INR",
    },
    orderId: {
      type: String,
      required: true,
    },
    paymentId: {
      type: String,
    },
    status: {
      type: String,
      default: "created",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
