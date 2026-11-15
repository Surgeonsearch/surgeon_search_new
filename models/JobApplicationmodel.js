const mongoose = require("mongoose");

const JobApplicationSchema = new mongoose.Schema(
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
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
    location: { type: String, required: true },
    state: {
      type: String,
    },
    district: {
      type: String,
    },
    cvResume: { type: String },
    linkedIn: { type: String },
    notes: { type: String },
    status: {
      type: String,
      enum: [
        "Applied",
        "rejected",
        "interview scheduled",
        "selected",
        "job closed",
      ],
      default: "Applied",
    },
    isinterviewscheduled: {
      type: Boolean,
      default: false,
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
    interviewMode: {
      type: String,
      enum: ["In-person", "Online"],
    },
    isCvFromProfile: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("JobApplication", JobApplicationSchema);
