const path = require("path");
const SurgeonProfile = require("../models/surgeonprofile");
const { getProfileInfoHandler } = require("../handler/surgeonProfileHandler");

const createProfile = async (req, res) => {
  try {
    const profileData = { ...req.body }

    if (req.files["profilePicture"]) {
      profileData.profilePicture = path.join(
        "uploads/profile_pictures",
        req.files["profilePicture"][0].filename
      )
    }

    if (req.files["cv"]) {
      profileData.cv = path.join(
        "uploads/job_applications",
        req.files["cv"][0].filename
      )
    }

    if (req.files["highestDegree"]) {
      profileData.highestDegree = path.join(
        "uploads/highest_degree_pdfs",
        req.files["highestDegree"][0].filename
      )
    }

    if (req.files["uploadLogBook"]) {
      profileData.uploadLogBook = path.join(
        "uploads/log_books",
        req.files["uploadLogBook"][0].filename
      )
    }

    const profile = new SurgeonProfile(profileData)
    await profile.save()

    res.status(201).json({
      message: "Profile created successfully",
      profile
    })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
}


const profileinfo = async (req, res) => {
  try {
    const { profile_id } = req.params;
    const profile = await getProfileInfoHandler(profile_id);

    if (!profile) {
      return res.status(404).json({ message: "Profile not found" });
    }

    res.status(200).json(profile);
  } catch (error) {
    console.error("Error fetching profile info:", error);
    res.status(500).json({ message: "Server error", error });
  }
};

module.exports = { createProfile,profileinfo };
