const SurgeonProfile = require("../models/surgeonprofile");

const createProfile = async (req, res) => {
  try {
    const profileData = { ...req.body };

    if (req.files["profilePicture"]) {
      profileData.profilePicture = req.files["profilePicture"][0].path;
    }

    if (req.files["cv"]) {
      profileData.cv = req.files["cv"][0].path;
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
