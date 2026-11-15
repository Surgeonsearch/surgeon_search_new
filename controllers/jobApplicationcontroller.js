const JobApplication = require("../models/JobApplicationmodel");
const SurgeonProfile =require("../models/surgeonprofile")
const HospitalProfile = require("../models/hospitalProfileModel");
const JobPost = require("../models/hospitalJobPostModel");
const { sendToUser } = require("../utils/sendNotification");
const escapeRegex = require("../utils/escapeRegex");

const isSurgeon = (user) => ["Surgeon", "surgeon"].includes(user.type);
const isHealthcare = (user) => user.type === "Healthcare Organizations";

const getSurgeonProfileFilters = (query) => {
  const filters = {};
  const textFields = ["state", "speciality"];

  for (const field of textFields) {
    const value = query[field];
    if (value !== undefined && typeof value !== "string") {
      return { filters, error: `${field} must be a string.` };
    }
    if (typeof value === "string" && value.trim()) {
      filters[field] = {
        $regex: escapeRegex(value.trim()),
        $options: "i",
      };
    }
  }

  return { filters, error: null };
};

const filterApplicationsBySurgeonProfile = async (applications, query) => {
  const { filters, error } = getSurgeonProfileFilters(query);
  if (error || Object.keys(filters).length === 0) {
    return { applications, error };
  }

  const matchingProfiles = await SurgeonProfile.find({
    profile_id: { $in: applications.map((application) => application.surgeonprofile_id) },
    ...filters,
  }).select("profile_id").lean();
  const matchingProfileIds = new Set(
    matchingProfiles.map((profile) => profile.profile_id.toString())
  );

  return {
    applications: applications.filter((application) =>
      matchingProfileIds.has(application.surgeonprofile_id?.toString())
    ),
    error: null,
  };
};

const applyForJob = async (req, res) => {
  try {
    const { job_id, surgeonprofile_id } = req.body;

    if (!job_id || !surgeonprofile_id) {
      return res.status(400).json({
        message: "job_id and surgeonprofile_id are required",
      });
    }

    if (!isSurgeon(req.authUser)) {
      return res.status(403).json({ message: "Surgeon access required." });
    }

    if (surgeonprofile_id !== req.authUser._id.toString()) {
      return res.status(403).json({ message: "You can only apply using your own profile." });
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
      ? req.file.path.replace(/.*uploads[\\\/]/, "uploads/")
      : null;

    const applicationData = {
      ...req.body,
      cvResume: filePath,
    };

    const application = await JobApplication.create(applicationData);

    // 🔔 PUSH NOTIFICATION: Notify healthcare that someone applied
    try {
      const healthcare_id = req.body.healthcare_id;
      if (healthcare_id) {
        const applicantName = req.body.firstName
          ? `${req.body.firstName} ${req.body.lastName || ''}`.trim()
          : 'A surgeon';

        await sendToUser(
          healthcare_id,
          'New Job Application! 📋',
          `${applicantName} has applied for your job posting. Review their application now.`,
          { type: 'new_application', job_id: String(job_id) }
        );
      }
    } catch (notifErr) {
      console.error("Notification error (non-blocking):", notifErr.message);
    }

    // 🔔 PUSH NOTIFICATION: Confirm to surgeon that application is submitted
    try {
      await sendToUser(
        surgeonprofile_id,
        'Application Submitted ✅',
        'You have successfully applied for the job. Explore other available opportunities too!',
        { type: 'application_submitted', job_id: String(job_id) }
      );
    } catch (notifErr) {
      console.error("Notification error (non-blocking):", notifErr.message);
    }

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

    if (!isSurgeon(req.authUser)) {
      return res.status(403).json({ message: "Surgeon access required." });
    }

    if (surgeonprofile_id !== req.authUser._id.toString()) {
      return res.status(403).json({ message: "You can only view your own applications." });
    }

    const appliedJobs = await JobApplication.find({
      surgeonprofile_id: req.authUser._id,
    }).lean();

    if (appliedJobs.length === 0) {
      return res.status(404).json({ message: "No applications found." });
    }

    const FILE_BASE_URL = "http://13.203.194.88:3000/";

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

const FILE_BASE_URL = "http://13.203.194.88:3000/";

const getAppliedJobsByJobId = async (req, res) => {
  try {
    const { job_id } = req.params;

    if (!job_id) {
      return res.status(400).json({ message: "job_id is required." });
    }

    if (!isHealthcare(req.authUser)) {
      return res.status(403).json({ message: "Healthcare access required." });
    }

    const ownedJob = await JobPost.findOne({
      _id: job_id,
      healthcare_id: req.authUser._id,
    }).select("_id").lean();

    if (!ownedJob) {
      return res.status(404).json({ message: "Job not found." });
    }

    // Fetch job applications
    let appliedJobs = await JobApplication.find({ job_id }).lean();

    if (appliedJobs.length === 0) {
      return res.status(404).json({ message: "No applications found." });
    }

    const filteredApplications = await filterApplicationsBySurgeonProfile(
      appliedJobs,
      req.query
    );
    if (filteredApplications.error) {
      return res.status(400).json({ message: filteredApplications.error });
    }
    appliedJobs = filteredApplications.applications;

    if (appliedJobs.length === 0) {
      return res.status(404).json({ message: "No matching surgeons found." });
    }

    // Previous generic mapping comment retained:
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

    if (!isHealthcare(req.authUser)) {
      return res.status(403).json({ message: "Healthcare access required." });
    }

    const ownedJob = await JobPost.findOne({
      _id: job_id,
      healthcare_id: req.authUser._id,
    }).select("_id").lean();

    if (!ownedJob) {
      return res.status(404).json({ message: "Job not found." });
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

    // Save previous status for comparison
    const previousStatus = existingApplication.status;

    // 3. Update safely using BOTH filters
    const updatedApplication = await JobApplication.findOneAndUpdate(
      { surgeonprofile_id, job_id },
      { $set: req.body },
      { new: true, runValidators: true }
    ).lean()

    // 🔔 PUSH NOTIFICATIONS: Based on status change
    const newStatus = req.body.status;
    if (newStatus && newStatus !== previousStatus) {
      try {
        if (newStatus === 'selected') {
          // Notify surgeon: Congratulations!
          await sendToUser(
            surgeonprofile_id,
            'Congratulations! 🎉',
            'You have been selected for the position! Check your application for details.',
            { type: 'job_selected', job_id: String(job_id) }
          );

          // Notify healthcare: Successfully selected a candidate
          if (existingApplication.healthcare_id) {
            await sendToUser(
              existingApplication.healthcare_id.toString(),
              'Candidate Selected ✅',
              'You have successfully selected a candidate for your job posting.',
              { type: 'candidate_selected', job_id: String(job_id) }
            );
          }
        } else if (newStatus === 'rejected') {
          // Notify surgeon: Not selected
          await sendToUser(
            surgeonprofile_id,
            'Application Update',
            'Unfortunately, you were not selected for this position. Explore other available job opportunities.',
            { type: 'job_rejected', job_id: String(job_id) }
          );
        } else if (newStatus === 'interview scheduled') {
          // Notify surgeon: Interview scheduled (via status change)
          await sendToUser(
            surgeonprofile_id,
            'Interview Scheduled! 📅',
            'Your interview has been scheduled. Please check the details.',
            { type: 'interview_scheduled', job_id: String(job_id) }
          );
        }
      } catch (notifErr) {
        console.error("Notification error (non-blocking):", notifErr.message);
      }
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

    if (!isHealthcare(req.authUser)) {
      return res.status(403).json({ message: "Healthcare access required." });
    }

    if (healthcare_id !== req.authUser._id.toString()) {
      return res.status(403).json({ message: "You can only view applications for your account." });
    }

    const ownedJobs = await JobPost.find({
      healthcare_id: req.authUser._id,
    }).select("_id").lean();
    const ownedJobIds = ownedJobs.map((job) => job._id);
    const appliedJobs = await JobApplication.find({
      job_id: { $in: ownedJobIds },
    }).lean();

    if (appliedJobs.length === 0) {
      return res.status(404).json({ message: "No applications found." });
    }

    const filterResult = await filterApplicationsBySurgeonProfile(
      appliedJobs,
      req.query
    );
    if (filterResult.error) {
      return res.status(400).json({ message: filterResult.error });
    }

    if (filterResult.applications.length === 0) {
      return res.status(404).json({ message: "No matching surgeons found." });
    }

    // Add surgeon profile data based on surgeonprofile_id -> profile_id match
    // Previous unfiltered result mapping retained:
    // const finalData = await Promise.all(
    //   appliedJobs.map(async (app) => {
    const finalData = await Promise.all(
      // Previous unfiltered list: appliedJobs.map(async (app) => {
      filterResult.applications.map(async (app) => {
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
