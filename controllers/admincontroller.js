const SurgeonProfile = require("../models/surgeonprofile");
const HealthCareProfile = require("../models/hospitalProfileModel");
const JobPost = require("../models/hospitalJobPostModel");

const getAllSurgeons = async (req, res) => {
  try {
    const surgeons = await SurgeonProfile.find().sort({ createdAt: -1 });

    const updatedSurgeons = surgeons.map((item) => {
      const surgeonObj = item.toObject();

      if (surgeonObj.profilePicture) {
        surgeonObj.profilePicture = `http://13.203.194.88:3000/${surgeonObj.profilePicture}`;
      }

      return surgeonObj;
    });

    return res.status(200).json({
      message: "All surgeons fetched successfully",
      total: updatedSurgeons.length,
      data: updatedSurgeons
    });
  } catch (error) {
    console.error("Error fetching surgeons:", error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

const getAllHealthCareProfiles = async (req, res) => {
  try {
    const healthcareProfiles = await HealthCareProfile.find().sort({ createdAt: -1 });

    const updatedProfiles = healthcareProfiles.map((item) => {
      const profileObj = item.toObject();

      if (profileObj.hospitalLogo) {
        profileObj.hospitalLogo = `http://13.203.194.88:3000/${profileObj.hospitalLogo}`;
      }

      return profileObj;
    });

    return res.status(200).json({
      message: "All healthcare profiles fetched successfully",
      total: updatedProfiles.length,
      data: updatedProfiles
    });
  } catch (error) {
    console.error("Error fetching healthcare profiles:", error);
    return res.status(500).json({
      message: "Internal server error"
    });
  }
};

const getAllHospitalJobPosts = async (req, res) => {
  try {
    let filters = { ...req.body };

    // Convert numeric strings to numbers
    Object.keys(filters).forEach(key => {
      if (!isNaN(filters[key])) {
        filters[key] = Number(filters[key]);
      }
    });

    // Fetch job posts
    const jobPosts = await JobPost.find(filters).sort({ createdAt: -1 }).lean();

    // Add prefix to hospitalLogo
    const prefix = "http://13.203.194.88:3000/";

    const updatedPosts = jobPosts.map(post => {
      return {
        ...post,
        hospitalLogo: post.hospitalLogo
          ? prefix + post.hospitalLogo
          : null
      };
    });

    res.status(200).json({
      message: "Hospital job posts fetched successfully",
      count: updatedPosts.length,
      appliedFilters: filters,
      data: updatedPosts
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching hospital job posts",
      error: error.message
    });
  }
};




module.exports = {
  getAllSurgeons,getAllHealthCareProfiles,getAllHospitalJobPosts
};
