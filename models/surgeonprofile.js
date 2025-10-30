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
  workExperience: [
    {
      designation: String,
      healthcareOrganization: String,
      from: Date,
      to: Date,
      location: String,
    },
  ],
  cv: {
    type: String,
  },
  portfolioLinks: {
    type: String,
  },
  termsAccepted: {
    type: Boolean
  },
});

module.exports = mongoose.model("surgeonprofile", surgeonProfileSchema);
