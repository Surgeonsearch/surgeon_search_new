const mongoose = require("mongoose");

const surgeonProfileSchema = new mongoose.Schema({
  profile_id: {
    type: mongoose.Schema.Types.ObjectId,
  },
  fullName: {
    type: String,
  },
  phoneNumber: {
    type: String,
  },
  email: {
    type: String,
  },
  location: {
    type: String,
  },
  profilePicture: {
    type: String,
  },
  degree: {
    type: String,
  },
  speciality: {
    type: String,
  },
  subSpeciality: {
    type: String,
  },
  summaryProfile: {
    type: String,
  },
  highestDegree: {
    type: String,
  },
  state: {
    type: String,
  },
  district: {
    type: String,
  },
  yearsOfExperience: {
    type: Number,
    enum: Array.from({ length: 40 }, (_, i) => i + 1),
  },
  surgicalExperience: {
    type: String,
    enum: [
      "0-10",
      "10-50",
      "50-100",
      "100-500",
      "1000-5000",
      "5000-10000",
      "More than 10000",
    ],
  },
  uploadLogBook: {
    type: String,
  },
  workExperience: [
    {
      designation: String,
      healthcareOrganization: String,
      from: Date,
      to: Date,
      location: String,
      tillDate: Boolean,
    },
  ],
  cv: {
    type: String,
  },
  portfolioLinks: {
    type: String,
  },
  termsAccepted: {
    type: Boolean,
  },
},{ timestamps: true }
);

module.exports = mongoose.model("surgeonprofile", surgeonProfileSchema);
