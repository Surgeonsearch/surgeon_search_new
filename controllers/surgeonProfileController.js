const path = require("path");
const SurgeonProfile = require("../models/surgeonprofile");
const JobPost = require("../models/hospitalJobPostModel");
const JobApplication = require("../models/JobApplicationmodel");
const { getProfileInfoHandler } = require("../handler/surgeonProfileHandler");

const createProfile = async (req, res) => {
  try {
    const profileData = { ...req.body }

    if (String(profileData.profile_id) !== req.authUser._id.toString()) {
      return res.status(403).json({ message: "You can only create your own surgeon profile." });
    }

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

const editSurgeonProfile = async (req, res) => {
  try {
    const { profile_id } = req.params

    if (!profile_id) {
      return res.status(400).json({ message: "profile_id is required" })
    }

    if (profile_id !== req.authUser._id.toString()) {
      return res.status(403).json({ message: "You can only edit your own surgeon profile." });
    }

    let updateData = { ...req.body }

    if (req.files?.profilePicture) {
      updateData.profilePicture = path.join(
        "uploads/profile_pictures",
        req.files.profilePicture[0].filename
      )
    }

    if (req.files?.cv) {
      updateData.cv = path.join(
        "uploads/job_applications",
        req.files.cv[0].filename
      )
    }

    if (req.files?.highestDegree) {
      updateData.highestDegree = path.join(
        "uploads/highest_degree_pdfs",
        req.files.highestDegree[0].filename
      )
    }

    if (req.files?.uploadLogBook) {
      updateData.uploadLogBook = path.join(
        "uploads/log_books",
        req.files.uploadLogBook[0].filename
      )
    }

    const updatedProfile = await SurgeonProfile.findOneAndUpdate(
      { profile_id: profile_id },
      updateData,
      { new: true }
    )

    if (!updatedProfile) {
      return res.status(404).json({
        message: "Profile not found for given profile_id"
      })
    }

    res.status(200).json({
      message: "Profile updated successfully",
      updatedProfile
    })

  } catch (error) {
    res.status(500).json({ error: error.message })
  }
}


const profileinfo = async (req, res) => {
  try {
    const { profile_id } = req.params;

    if (["Surgeon", "surgeon"].includes(req.authUser.type)) {
      if (profile_id !== req.authUser._id.toString()) {
        return res.status(403).json({ message: "You can only view your own surgeon profile." });
      }
    } else if (req.authUser.type === "Healthcare Organizations") {
      const ownedJobs = await JobPost.find({
        healthcare_id: req.authUser._id,
      }).select("_id").lean();
      const hasApplication = await JobApplication.exists({
        surgeonprofile_id: profile_id,
        job_id: { $in: ownedJobs.map((job) => job._id) },
      });

      if (!hasApplication) {
        return res.status(404).json({ message: "Profile not found" });
      }
    } else if (req.authUser.type !== "Admin") {
      return res.status(403).json({ message: "You are not allowed to view surgeon profiles." });
    }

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

module.exports = { createProfile,profileinfo,editSurgeonProfile };
