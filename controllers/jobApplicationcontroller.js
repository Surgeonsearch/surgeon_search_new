const JobApplication = require("../models/JobApplicationmodel");
const SurgeonProfile =require("../models/surgeonprofile")
const HospitalProfile = require("../models/hospitalProfileModel");

const applyForJob = async (req, res) => {
  try {
    const { job_id, surgeonprofile_id } = req.body;

    if (!job_id || !surgeonprofile_id) {
      return res.status(400).json({
        message: "job_id and surgeonprofile_id are required",
      });
    }

    // ✅ Check if already applied
    const alreadyApplied = await JobApplication.findOne({
      job_id,
      surgeonprofile_id,
    });

    if (alreadyApplied) {
      return res.status(409).json({
        message: "You have already applied for this job",
      });
    }

    // ✅ convert absolute path → relative path
    const filePath = req.file
      ? req.file.path.replace(/.*uploads[\\/]/, "uploads/")
      : null;

    const applicationData = {
      ...req.body,
      cvResume: filePath,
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

    const FILE_BASE_URL = "http://13.203.67.154:3000/";

    // 👉 Add hospital logo prefix for each job
    const finalData = await Promise.all(
      appliedJobs.map(async (job) => {
        
        // find hospital profile using healthcare_id
        const hospital = await HospitalProfile.findOne({
          healthcare_id: job.healthcare_id
        }).lean();

        // extract hospitalLogo
        const hospitalLogo = hospital?.hospitalLogo
          ? FILE_BASE_URL + hospital.hospitalLogo
          : null;

        return {
          ...job,
          hospitalLogo
        };
      })
    );

    return res.status(200).json({
      message: "Applied jobs fetched successfully.",
      count: finalData.length,
      data: finalData,
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server error.",
      error: error.message,
    });
  }
};

const FILE_BASE_URL = "http://13.203.67.154:3000/";

const getAppliedJobsByJobId = async (req, res) => {
  try {
    const { job_id } = req.params;

    if (!job_id) {
      return res.status(400).json({ message: "job_id is required." });
    }

    // Fetch job applications
    let appliedJobs = await JobApplication.find({ job_id }).lean();

    if (appliedJobs.length === 0) {
      return res.status(404).json({ message: "No applications found." });
    }

    // Loop through each application and attach surgeon profile
    const finalData = await Promise.all(
      appliedJobs.map(async (app) => {
        console.log("\nChecking surgeonprofile_id:", app.surgeonprofile_id);

        // Find surgeon where profile_id matches surgeonprofile_id
        const surgeon = await SurgeonProfile.findOne({
          profile_id: app.surgeonprofile_id,   // 👈 MATCHING RIGHT FIELD
        }).lean();

        if (!surgeon) {
          console.log("❌ No surgeon found for:", app.surgeonprofile_id);
        } else {
          console.log("✅ Surgeon Found:", surgeon.profile_id);
        }

        return {
          ...app,
          profilePicture: surgeon?.profilePicture
            ? FILE_BASE_URL + surgeon.profilePicture
            : null,
          cv: surgeon?.cv
            ? FILE_BASE_URL + surgeon.cv
            : null,

            cvResume: app.cvResume
        ? FILE_BASE_URL + app.cvResume   // ✅ THIS RETURNS FULL URL
        : null,
        };
      })
    );

    return res.status(200).json({
      message: "Applied jobs fetched successfully.",
      count: finalData.length,
      data: finalData,
    });

  } catch (error) {
    console.log("ERROR:", error);
    return res.status(500).json({
      message: "Server error.",
      error: error.message,
    });
  }
};


const editAppliedJobsBySurgeonAndJobId = async (req, res) => {
  try {
    const { surgeonprofile_id, job_id } = req.params

    // ✅ Required params validation
    if (!surgeonprofile_id || !job_id) {
      return res.status(400).json({
        message: "surgeonprofile_id and job_id are required"
      })
    }

    // 1. Fetch exact application
    const existingApplication = await JobApplication.findOne({
      surgeonprofile_id,
      job_id
    })

    if (!existingApplication) {
      return res.status(404).json({
        message: "Application not found for this surgeon and job"
      })
    }

    // 2. Block ONLY interview scheduled → rejected
/*     if (
      existingApplication.status === "interview scheduled" &&
      req.body.status === "rejected"
    ) {
      return res.status(403).json({
        message: "You cannot change the status from interview scheduled to rejected"
      })
    } */

    // ✅ Applied → Rejected is allowed

    // 3. Update safely using BOTH filters
    const updatedApplication = await JobApplication.findOneAndUpdate(
      { surgeonprofile_id, job_id },
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean()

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

    // Get job applications belonging to this healthcare
    const appliedJobs = await JobApplication.find({ healthcare_id }).lean();

    if (appliedJobs.length === 0) {
      return res.status(404).json({ message: "No applications found." });
    }

    // Add surgeon profile data based on surgeonprofile_id -> profile_id match
    const finalData = await Promise.all(
      appliedJobs.map(async (app) => {
        console.log("Checking surgeonprofile_id:", app.surgeonprofile_id);

        // Match with SurgeonProfile.profile_id
        const surgeon = await SurgeonProfile.findOne({
          profile_id: app.surgeonprofile_id,
        }).lean();

        if (!surgeon) {
          console.log("❌ No surgeon found for:", app.surgeonprofile_id);
        } else {
          console.log("✅ Surgeon found:", surgeon.profile_id);
        }

        return {
          ...app,
          profilePicture: surgeon?.profilePicture
            ? FILE_BASE_URL + surgeon.profilePicture
            : null,
          cv: surgeon?.cv
            ? FILE_BASE_URL + surgeon.cv
            : null,
            cvResume: app.cvResume
        ? FILE_BASE_URL + app.cvResume   // ✅ THIS RETURNS FULL URL
        : null,
        };
      })
    );

    return res.status(200).json({
      message: "Applied jobs fetched successfully.",
      count: finalData.length,
      data: finalData,
    });

  } catch (error) {
    console.log("ERROR:", error);
    return res.status(500).json({
      message: "Server error.",
      error: error.message,
    });
  }
};



module.exports = { applyForJob,getAppliedJobsBySurgeon,getAppliedJobsByJobId,getAppliedJobsByHealthcare,editAppliedJobsBySurgeonAndJobId  };
