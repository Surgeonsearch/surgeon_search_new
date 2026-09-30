const HospitalProfile = require("../models/hospitalProfileModel");
const sign_up = require("../models/signup");
const JobPost = require("../models/hospitalJobPostModel");
const InterviewSchedule = require("../models/InterviewScheduleModel")
const JobApplication = require("../models/JobApplicationmodel")
const mongoose = require("mongoose");
const path = require("path"); 
const createHospitalProfile = async (req, res) => {
  try {
   const profileData = { 
      ...req.body,
      isKYCVerified: false 
    };

    // Save hospital logo if uploaded
    if (req.files && req.files["hospitalLogo"]) {
      profileData.hospitalLogo = path.join(
        "uploads/hospital_logos",
        req.files["hospitalLogo"][0].filename
      );
    }

    // ----------------------------------
    //  AUTO PAYMENT ASSIGNMENT LOGIC
    // ----------------------------------

    let paymentAmount = 0;

    // 1. Medical Colleges
    if (profileData.facilityCategory === "Medical Colleges") {
      paymentAmount = 3000;
    }

    // 2. Hospitals / Government-Aided Hospitals (SIZE BASED)
    else if (profileData.facilityCategory === "Hospitals / Government-Aided Hospitals") {

      if (profileData.hospitalType === "Small (< 50 beds)") {
        paymentAmount = 1000;
      }
      else if (profileData.hospitalType === "Medium (50-100 beds)") {
        paymentAmount = 3000;
      }
      else if (profileData.hospitalType === "Large (> 100 beds)") {
        paymentAmount = 5000;
      }
    }

    // 3. Corporate Hospitals
    else if (profileData.facilityCategory === "Corporate") {
      paymentAmount = 7500;  // Updated as per your instruction
    }

    // 4. Group Practice
    else if (profileData.facilityCategory === "Group Practice") {
      paymentAmount = 1000;
    }

    // Assign final payment (Fixed ₹5500 as per latest specification)
    profileData.paymentAmount = 5500;

    // ----------------------------------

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

const editHospitalProfile = async (req, res) => {
  try {
    const { healthcare_id } = req.params;

    if (!healthcare_id) {
      return res.status(400).json({
        message: "healthcare_id is required",
      });
    }

    // ✅ Fetch existing profile
    const existingProfile = await HospitalProfile.findOne({ healthcare_id });

    if (!existingProfile) {
      return res.status(404).json({
        message: "Hospital profile not found",
      });
    }

    // ✅ Allowed updates
    const allowedUpdates = {
      hospitalName: req.body.hospitalName,
      phoneNumber: req.body.phoneNumber,
      email: req.body.email,
      location: req.body.location,
      hospitalOverview: req.body.hospitalOverview,
      hospitalWebsite: req.body.hospitalWebsite,
      departmentsAvailable: req.body.departmentsAvailable,
      hrContact: req.body.hrContact,
      termsAccepted: req.body.termsAccepted,
      paymentAmount: existingProfile.paymentAmount, // 🔒 PAYMENT LOCKED
      isKYCVerified: req.body.isKYCVerified // ✅ KYC ALLOWED
    };

    // ✅ Upload new logo if provided
    if (req.files && req.files["hospitalLogo"]) {
      allowedUpdates.hospitalLogo = path.join(
        "uploads/hospital_logos",
        req.files["hospitalLogo"][0].filename
      );
    }

    // 🚫 DO NOT UPDATE THESE FIELDS
    allowedUpdates.facilityCategory = existingProfile.facilityCategory;
    allowedUpdates.hospitalType = existingProfile.hospitalType;

    // ✅ Update Hospital Profile
    const updatedProfile = await HospitalProfile.findOneAndUpdate(
      { healthcare_id },
      allowedUpdates,
      { new: true }
    );

    // ✅ SYNC KYC TO ALL JOB POSTS (STRING + OBJECTID SAFE FIX ✅)
    if (req.body.isKYCVerified === true || req.body.isKYCVerified === "true") {
      await JobPost.updateMany(
        {
          $or: [
            { healthcare_id: healthcare_id }, // ✅ for STRING
            { healthcare_id: new mongoose.Types.ObjectId(healthcare_id) } // ✅ for ObjectId
          ]
        },
        { $set: { isKYCVerified: true } }
      );
    }

    res.status(200).json({
      message: "Hospital profile updated successfully",
      data: updatedProfile,
    });

  } catch (error) {
    res.status(500).json({
      message: "Error updating hospital profile",
      error: error.message,
    });
  }
};

const getHospitalProfileById = async (req, res) => {
  try {
    const { healthcare_id } = req.params;

    if (!healthcare_id) {
      return res.status(400).json({
        message: "healthcare_id is required"
      });
    }

    // Fetch FULL hospital profile by healthcare_id
    const profile = await HospitalProfile.findOne({ healthcare_id }).lean();

    if (!profile) {
      return res.status(404).json({
        message: "Hospital profile not found for this healthcare_id",
      });
    }

    // Convert logo URL only if exists
    const hospitalLogo = profile.hospitalLogo
      ? `http://13.203.194.88:3000/${profile.hospitalLogo}`
      : null;

    // Return everything + updated logo URL
    res.status(200).json({
      message: "Hospital profile fetched successfully",
      data: {
        ...profile,
        hospitalLogo
      },
    });

  } catch (error) {
    res.status(500).json({
      message: "Error fetching hospital profile",
      error: error.message,
    });
  }
};


const eligiblecheckforjobpost = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Find user
    const user = await sign_up.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    // Evaluate subscription and trial status
    const now = new Date();
    const trialDurationMs = 30 * 24 * 60 * 60 * 1000;
    const isTrialActive = (user.freetrail1month === true || user.freetrail2month === true) && (now - new Date(user.createdAt)) < trialDurationMs;
    const isSubscriptionActive = user.isSubscribed === true && user.subscriptionEndDate && new Date(user.subscriptionEndDate) > now;
    const hasAccess = isTrialActive || isSubscriptionActive;

    // 2. Find hospital using healthcare_id = user._id
    const hospital = await HospitalProfile.findOne({ healthcare_id: id })
      .select("paymentAmount healthcare_id facilityCategory hospitalType");

    return res.status(200).json({
      _id: user._id,
      fullname: user.fullname,
      email: user.email,
      freetrail1month: isTrialActive,
      freetrail2month: hasAccess, // backward compatibility
      isSubscribed: isSubscriptionActive,
      subscriptionStartDate: user.subscriptionStartDate || null,
      subscriptionEndDate: user.subscriptionEndDate || null,
      hasAccess: hasAccess,
      healthcare_id: hospital ? hospital.healthcare_id : null,
      paymentAmount: 5500, // Fixed ₹5500 as requested
      facilityCategory: hospital ? hospital.facilityCategory : null,
      hospitalType: hospital ? hospital.hospitalType : null
    });

  } catch (error) {
    console.error("Error:", error);
    return res.status(500).json({ message: "Internal Server Error" });
  }
};


const createHospitalJobPost = async (req, res) => {
  try {
    const jobData = req.body;

    if (!jobData.jobTitle || !jobData.department || !jobData.jobType) {
      return res.status(400).json({
        message: "Job Title Department and Job Type are required fields"
      });
    }

    if (!jobData.healthcare_id) {
      return res.status(400).json({
        message: "Healthcare ID is required to create a job post"
      });
    }

    // auto fetch hospital name, location, logo
    const hospital = await HospitalProfile.findOne({
      healthcare_id: jobData.healthcare_id
    }).select("hospitalName hospitalLogo isKYCVerified");

    if (!hospital) {
      return res.status(404).json({
        message: "No hospital found with the given healthcare_id"
      });
    }

    jobData.hospitalName = hospital.hospitalName;
    jobData.hospitalLogo = hospital.hospitalLogo;
    jobData.isKYCVerified = hospital.isKYCVerified;

    // auto status logic
if (!jobData.status) {
  // User did NOT send status → use deadline to decide
  if (jobData.applicationDeadline) {
    const deadline = new Date(jobData.applicationDeadline);
    const today = new Date();

    jobData.status = deadline > today ? "Active" : "Closed";
  } else {
    // If no status and no deadline, default to Active
    jobData.status = "Active";
  }
}
    const newJobPost = new JobPost(jobData);
    await newJobPost.save();

    res.status(201).json({
      message: "Hospital job post created successfully",
      data: newJobPost
    });

  } catch (error) {
    res.status(500).json({
      message: "Error creating hospital job post",
      error: error.message
    });
  }
};




const getAllHospitalJobPosts = async (req, res) => {
  try {
    let filters = { ...req.body };

    // ✅ DEFAULT STATUS FILTER (EXCLUDE CLOSED)
    if (!filters.status) {
      filters.status = { $in: ["job filled", "extended", "Active"] };
    }

    // ✅ Convert numeric strings to numbers
    Object.keys(filters).forEach(key => {
      if (!isNaN(filters[key])) {
        filters[key] = Number(filters[key]);
      }
    });

    // ✅ Fetch job posts
    const jobPosts = await JobPost.find(filters)
      .sort({ createdAt: -1 })
      .lean();

    // ✅ Add prefix to hospitalLogo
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

    // ----- ADD PREFIX HERE ONLY -----
    const prefix = "http://13.203.194.88:3000/";

    // Convert mongoose document → plain object
    const jobObj = job.toObject();

    jobObj.hospitalLogo = jobObj.hospitalLogo
      ? prefix + jobObj.hospitalLogo
      : null;
    // ---------------------------------

    res.status(200).json({
      message: "Job post fetched successfully.",
      data: jobObj,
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
    const { id } = req.params
    const updateData = req.body

    if (!id) {
      return res.status(400).json({ message: "Job ID is required." })
    }

    if (!updateData || Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: "No data provided to update." })
    }

    // ✅ UPDATE JOB POST
    const updatedJob = await JobPost.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    ).lean()

    if (!updatedJob) {
      return res.status(404).json({ message: "Job post not found." })
    }

    // ✅ IF JOB IS CLOSED
    if (req.body.status === "closed") {

      // ✅ CLOSE ALL INTERVIEWS FOR THIS JOB
      await InterviewSchedule.updateMany(
        { job_id: updatedJob._id },
        { $set: { isinterviewclosed: true } }
      )

      // ✅ UPDATE ONLY NON-SELECTED APPLICANTS
      await JobApplication.updateMany(
        { 
          job_id: updatedJob._id,
          status: { $ne: "selected" }   // ✅ EXCLUDE SELECTED
        },
        {
          $set: {
            status: "job closed",
            isjobclosed: true
          }
        }
      )
    }

    return res.status(200).json({
      message: "Job post updated successfully.",
      data: updatedJob,
    })

  } catch (error) {
    console.error("Error updating job post:", error)

    return res.status(500).json({
      message: "Internal server error.",
      error: error.message,
    })
  }
}




module.exports = { createHospitalProfile,getHospitalProfileById,createHospitalJobPost,getAllHospitalJobPosts,getJobsByHospital,getHospitalJobPostforsurgeon,JobPostForHospitalEdit,eligiblecheckforjobpost,editHospitalProfile};
