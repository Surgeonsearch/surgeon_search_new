const mongoose = require('mongoose');

const fcmTokenSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'sign_up',
      required: true,
      index: true, // ✅ Direct index for fast user lookup
    },
    token: {
      type: String,
      required: true,
    },
    platform: {
      type: String,
      enum: ['android', 'ios'],
      required: true,
    },
    user_role: {
      type: String,
      enum: ['Surgeon', 'Healthcare Organizations'],
      required: true,
      index: true, // ✅ Direct index for fast role broadcasting
    },
  },
  { timestamps: true }
);

// Compound unique index: one token per user per device
fcmTokenSchema.index({ user_id: 1, token: 1 }, { unique: true });

module.exports = mongoose.model('FcmToken', fcmTokenSchema);
