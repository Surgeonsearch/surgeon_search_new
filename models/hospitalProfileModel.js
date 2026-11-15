const mongoose = require("mongoose");

const hrContactSchema = new mongoose.Schema({
  fullName: { type: String },
  designation: { type: String },
  mobileNumber: { type: String },
  email: { type: String },
});

const hospitalProfileSchema = new mongoose.Schema(
  {
    hospitalName: {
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
    state: {
      type: String,
    },
    district: {
      type: String,
    },
    hospitalLogo: {
      type: String, // store file URL or path
    },
    facilityCategory: {
      type: String,
      enum: [
        "Medical Colleges",
        "Hospitals / Government-Aided Hospitals",
        "Corporate",
        "Group Practice",
      ],
    },
    hospitalType: {
      type: String,
      enum: ["Small (< 50 beds)", "Medium (50-100 beds)", "Large (> 100 beds)"],
    },
    departmentsAvailable: {
      type: [
        {
          type: String,
          enum: [
            "Cardiology",
            "Orthopedics",
            "Surgical Oncology",
            "Neurosurgery",
            "Pediatric Surgery",
            "Urology",
            "General Medicine",
            "ENT",
            "Dermatology",
            "Radiology",
            "Gastroenterology",
            "Interventionists",
          ],
        },
      ],
      default: [],
    },
    hospitalOverview: {
      type: String,
    },
    hrContact: hrContactSchema,
    hospitalWebsite: {
      type: String,
    },
    termsAccepted: {
      type: Boolean,
      default: false,
    },
    healthcare_id: {
      type: mongoose.Schema.Types.ObjectId,
    },
    isKYCVerified: {
      type: Boolean,
      default: false,
    },
    paymentAmount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("HospitalProfile", hospitalProfileSchema);
