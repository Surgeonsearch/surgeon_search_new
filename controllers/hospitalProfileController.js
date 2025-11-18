const HospitalProfile = require("../models/hospitalProfileModel");
const JobPost = require("../models/hospitalJobPostModel");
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

const createHospitalJobPost = async (req, res) => {
  try {
    const jobData = req.body;
    if (!jobData.jobTitle || !jobData.department || !jobData.jobType) {
      return res.status(400).json({
        message: "Job Title, Department, and Job Type are required fields.",
      });
    }

    if (!jobData.healthcare_id) {
      return res.status(400).json({
        message: "Healthcare ID is required to create a job post.",
      });
    }
    const hospital = await HospitalProfile.findById(jobData.healthcare_id).select(
      "hospitalName location"
    );

    if (!hospital) {
      return res.status(404).json({
        message: "No hospital found with the given healthcare_id.",
      });
    }
    jobData.hospitalName = hospital.hospitalName;
    jobData.location = hospital.location;
    const newJobPost = new JobPost(jobData);
    await newJobPost.save();

    res.status(201).json({
      message: "Hospital job post created successfully",
      data: newJobPost,
    });
  } catch (error) {
    console.error("Error creating hospital job post:", error);
    res.status(500).json({
      message: "Error creating hospital job post",
      error: error.message,
    });
  }
};


const getAllHospitalJobPosts = async (req, res) => {
  try {
    const jobPosts = await JobPost.find().sort({ createdAt: -1 });

    res.status(200).json({
      message: "Hospital job posts fetched successfully",
      count: jobPosts.length,
      data: jobPosts,
    });
  } catch (error) {
    res.status(500).json({
      message: "Error fetching hospital job posts",
      error: error.message,
    });
  }
};

const getJobsByHospital = async (req, res) => {
  try {
    const { healthcare_id } = req.params;

    if (!healthcare_id) {
      return res.status(400).json({
        message: "Healthcare ID is required in the URL params.",
      });
    }

    // Main filter with healthcare_id
    const filter = { healthcare_id };

    // Add filters passed in JSON body
    Object.keys(req.body).forEach((key) => {
      if (req.body[key] !== undefined && req.body[key] !== "") {
        filter[key] = req.body[key];
      }
    });

    const jobs = await JobPost.find(filter).sort({ createdAt: -1 });

    if (jobs.length === 0) {
      return res.status(404).json({
        message: "No job posts found for the given filters.",
        count: 0,
        data: [],
      });
    }

    res.status(200).json({
      message: "Hospital job posts fetched successfully.",
      count: jobs.length,
      data: jobs,
    });
  } catch (error) {
    console.error("Error fetching jobs by hospital ID:", error);
    res.status(500).json({
      message: "Error fetching hospital job posts.",
      error: error.message,
    });
  }
};


const getHospitalJobPostforsurgeon = async (req, res) => {
  try {
    const { id } = req.params;

    if (!id) {
      return res.status(400).json({ message: "Job ID is required in params." });
    }

    const job = await JobPost.findById(id);

    if (!job) {
      return res.status(404).json({ message: "Job post not found." });
    }

    res.status(200).json({
      message: "Job post fetched successfully.",
      data: job,
    });
  } catch (error) {
    console.error("Error fetching job post:", error);
    res.status(500).json({
      message: "Error fetching job post.",
      error: error.message,
    });
  }
};

const JobPostForHospitalEdit = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    if (!id) {
      return res.status(400).json({ message: "Job ID is required." });
    }

    if (!updateData || Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: "No data provided to update." });
    }

    const updatedJob = await JobPost.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).lean();

    if (!updatedJob) {
      return res.status(404).json({ message: "Job post not found." });
    }

    return res.status(200).json({
      message: "Job post updated successfully.",
      data: updatedJob,
    });

  } catch (error) {
    console.error("Error updating job post:", error);
    return res.status(500).json({
      message: "Internal server error.",
      error: error.message,
    });
  }
};



module.exports = { createHospitalProfile,getHospitalProfileById,createHospitalJobPost,getAllHospitalJobPosts,getJobsByHospital,getHospitalJobPostforsurgeon,JobPostForHospitalEdit};
