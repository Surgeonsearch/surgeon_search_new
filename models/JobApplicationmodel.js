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
    cvResume: { type: String },
    linkedIn: { type: String },
    notes: { type: String },
      status: {
      type: String,
      enum: ["shortlisted", "rejected","interview scheduled"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("JobApplication", JobApplicationSchema);
