const path = require("path");
const SurgeonProfile = require("../models/surgeonprofile");

const createProfile = async (req, res) => {
  try {
    const profileData = { ...req.body };

    // Save only relative paths for uploaded files
    if (req.files["profilePicture"]) {
      profileData.profilePicture = path.join(
        "uploads/profile_pictures",
        req.files["profilePicture"][0].filename
      );
    }

    if (req.files["cv"]) {
      profileData.cv = path.join(
        "uploads/cvs",
        req.files["cv"][0].filename
      );
    }

    const profile = new SurgeonProfile(profileData);
    await profile.save();

    res.status(201).json({
      message: "Profile created successfully",
      profile,
    });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

module.exports = { createProfile };
