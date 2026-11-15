const mongoose = require("mongoose");

const interviewSchema = new mongoose.Schema(
  {
    job_id: {
      type: mongoose.Schema.Types.ObjectId,
    },
    healthcare_id: {
      type: mongoose.Schema.Types.ObjectId,
    },
    surgeonprofile_id: {
      type: mongoose.Schema.Types.ObjectId,
    },
    interviewDate: {
      type: Date,
    },
    startTime: {
      type: String,
    },
    endTime: {
      type: String,
    },
    additionalInstructions: {
      type: String,
    },
    coordinatorName: {
      type: String,
    },
    coordinatorPhone: {
      type: String,
    },
    confirmAgreement: {
      type: Boolean,
    },
    isinterviewclosed: {
      type: Boolean,
      default: false,
    },
    interviewMode: {
      type: String,
      enum: ["In-person", "Online"],
    },
    // ✅ Tracks reminders sent to prevent duplicates ('3d', '1d', '2h', '30m', 'followup')
    remindersSent: {
      type: [String],
      default: [],
      index: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("InterviewSchedule", interviewSchema);
