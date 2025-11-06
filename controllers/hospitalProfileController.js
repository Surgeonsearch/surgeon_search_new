const HospitalProfile = require("../models/hospitalProfileModel");
const path = require("path"); 
const createHospitalProfile = async (req, res) => {
  try {
    const profileData = { ...req.body };

    // Save hospital logo if uploaded
    if (req.files && req.files["hospitalLogo"]) {
      profileData.hospitalLogo = path.join(
        "uploads/hospital_logos",
        req.files["hospitalLogo"][0].filename
      );
    }

    const newProfile = new HospitalProfile(profileData);
    await newProfile.save();

    res.status(201).json({
      message: "Hospital profile created successfully",
      data: newProfile,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error creating hospital profile",
      error: error.message,
    });
  }
};

const getHospitalProfileById = async (req, res) => {
  try {
    const { healthcare_id } = req.params;

    // Fetch only the required fields including hospitalLogo
    const profile = await HospitalProfile.findById(healthcare_id).select(
      "hospitalName location email hospitalWebsite hospitalOverview departmentsAvailable hospitalLogo"
    );

    // Construct full URL for hospitalLogo
    const hospitalLogo = profile?.hospitalLogo
      ? `https://surgeon-search.onrender.com/${profile.hospitalLogo}`
      : null;

    res.status(200).json({
      message: "Hospital profile fetched successfully",
      data: profile
        ? {
            hospitalName: profile.hospitalName,
            location: profile.location,
            email: profile.email,
            hospitalWebsite: profile.hospitalWebsite,
            hospitalOverview: profile.hospitalOverview,
            departmentsAvailable: profile.departmentsAvailable,
            hospitalLogo,
          }
        : null,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching hospital profile",
      error: error.message,
    });
  }
};

module.exports = { createHospitalProfile,getHospitalProfileById};
