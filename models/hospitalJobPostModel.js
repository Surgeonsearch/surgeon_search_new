const mongoose = require("mongoose");

const jobPostSchema = new mongoose.Schema(
  {
    jobTitle: {
      type: String,
    },
    department: {
      type: String,
    },
    speciality: {
      type: String,
    },
    subSpeciality: {
      type: String,
    },
    jobType: {
      type: String,
      enum: ["Full Time", "Part Time/Locum", "Fee for service"],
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
    designation: {
  type: String,
  enum: [
    "Fellowship",
    "Senior Resident / Registrar",
    "Assistant / Associate Professor",
    "Associate Consultant",
    "Consultant / Professor",
    "Senior Consultant / Professor / Lead",
    "HOD / Chairman",
  ],
},
recruiter: {
  type: String,
  enum: [
    "HR / Management",
    "HOD / Senior Consultant / Hospital Owner",
    "Co-surgeon / Doctor",
  ],
},
    salaryRange: {
      type: String,
      enum: [
        "5 - 10 LPA",
        "10 - 15 LPA",
        "15 - 20 LPA",
        "20 - 25 LPA",
        "25 - 30 LPA",
        "30 - 35 LPA",
        "35 - 40 LPA",
        "40 - 45 LPA",
        "45 - 50 LPA",
        "50 - 60 LPA",
        "60 - 70 LPA",
        "70 - 80 LPA",
        "80 - 90 LPA",
        "90+ LPA",
        "Negotiable",
        "Not Disclosed",
      ],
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
    state: {
      type: String,
    },
    district: {
      type: String,
    },
    status: {
      type: String,
      enum: ["job filled", "extended", "closed", "Active"],
    },
    hospitalLogo: {
      type: String, // store file URL or path
    },
    isKYCVerified: {
      type: Boolean,
    },
    designation: {
  type: String,
  enum: [
    "Fellowship",
    "Senior Resident / Registrar",
    "Assistant / Associate Professor",
    "Associate Consultant",
    "Consultant / Professor",
    "Senior Consultant / Professor / Lead",
    "HOD / Chairman",
  ],
},
recruiter: {
  type: String,
  enum: [
    "HR / Management",
    "HOD / Senior Consultant / Hospital Owner",
    "Co-surgeon / Doctor",
  ],
},
  },
  { timestamps: true }
);

module.exports = mongoose.model("JobPost", jobPostSchema);
