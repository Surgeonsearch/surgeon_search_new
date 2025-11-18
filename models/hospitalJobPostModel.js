const mongoose = require("mongoose");

const jobPostSchema = new mongoose.Schema(
  {
    jobTitle: {
      type: String,
    },
    department: {
      type: String,
      enum: [
        "Cardiology",
        "Neurosurgery",
        "Orthopedics",
        "Urology",
        "General Surgery",
        "Plastic Surgery",
        "Other",
      ],
    },
    subSpeciality: {
      type: String,
      enum: [
        "Spine Surgery",
        "Interventional Cardiology",
        "Brain Surgery",
        "Neuro Surgery",
        "Other",
      ],
    },
    jobType: {
      type: String,
      enum: ["Full Time", "Part Time", "Contract"],
    },
    location: {
      type: String,
    },
    aboutRole: {
      type: String,
    },
    keyResponsibilities: {
      type: String,
    },
    preferredQualifications: {
      type: String,
    },
    minYearsOfExperience: {
      type: Number,
    },
    salaryRange: {
      type: String,
    },
    interviewMode: {
      type: String,
      enum: ["In-person", "Online"],
    },
    applicationDeadline: {
      type: Date,
    },
    healthcare_id: {
    type: mongoose.Schema.Types.ObjectId,
    },
    hospitalName: {
      type: String,
    },
    location: {
      type: String,
    },
  status: {
      type: String,
      enum: ["job filled", "extended", "closed"],
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("JobPost", jobPostSchema);
