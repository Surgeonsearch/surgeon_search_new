const JobApplication = require("../models/JobApplicationmodel");

const applyForJob = async (req, res) => {
  try {
    const applicationData = {
      ...req.body,                 // includes jobId, healthcare_id, surgeonprofile_id
      cvResume: req.file ? req.file.path : null,
    };

    const application = await JobApplication.create(applicationData);

    res.status(201).json({
      message: "Application submitted.",
      data: application,
    });

  } catch (error) {
    res.status(500).json({
      message: "Server error.",
      error: error.message,
    });
  }
};

const getAppliedJobsBySurgeon = async (req, res) => {
  try {
    const { surgeonprofile_id } = req.params;

    if (!surgeonprofile_id) {
      return res.status(400).json({ message: "surgeonprofile_id is required." });
    }

    const appliedJobs = await JobApplication.find({ surgeonprofile_id }).lean();

    if (appliedJobs.length === 0) {
      return res.status(404).json({ message: "No applications found." });
    }

    return res.status(200).json({
      message: "Applied jobs fetched successfully.",
      count: appliedJobs.length,
      data: appliedJobs,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server error.",
      error: error.message,
    });
  }
};

const getAppliedJobsByJobId = async (req, res) => {
  try {
    const { job_id } = req.params;

    if (!job_id) {
      return res.status(400).json({ message: "job_id is required." });
    }

    const appliedJobs = await JobApplication.find({ job_id }).lean();

    if (appliedJobs.length === 0) {
      return res.status(404).json({ message: "No applications found." });
    }

    return res.status(200).json({
      message: "Applied jobs fetched successfully.",
      count: appliedJobs.length,
      data: appliedJobs,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server error.",
      error: error.message,
    });
  }
};

const editAppliedJobsByJobId = async (req, res) => {
  try {
    const { healthcare_id } = req.params

    if (!healthcare_id) {
      return res.status(400).json({ message: "healthcare_id is required" })
    }

    const updatedApplication = await JobApplication.findOneAndUpdate(
      { healthcare_id },
      req.body,
      { new: true }
    ).lean()

    if (!updatedApplication) {
      return res.status(404).json({ message: "Application not found" })
    }

    return res.status(200).json({
      message: "Application updated successfully",
      data: updatedApplication
    })

  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message
    })
  }
}


const getAppliedJobsByHealthcare = async (req, res) => {
  try {
    const { healthcare_id } = req.params;

    if (!healthcare_id) {
      return res.status(400).json({ message: "healthcare_id is required." });
    }

    const appliedJobs = await JobApplication.find({ healthcare_id }).lean();

    if (appliedJobs.length === 0) {
      return res.status(404).json({ message: "No applications found." });
    }

    return res.status(200).json({
      message: "Applied jobs fetched successfully.",
      count: appliedJobs.length,
      data: appliedJobs,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server error.",
      error: error.message,
    });
  }
};



module.exports = { applyForJob,getAppliedJobsBySurgeon,getAppliedJobsByJobId,getAppliedJobsByHealthcare,editAppliedJobsByJobId };
