const InterviewSchedule = require("../models/InterviewScheduleModel");
const JobApplication = require("../models/JobApplicationmodel");
const surgeonprofile = require("../models/surgeonprofile");
const mongoose = require("mongoose");

const addInterviewSchedule = async (req, res) => {
  try {
    const { surgeonprofile_id, job_id, healthcare_id } = req.body;

    // ✅ REQUIRED ID VALIDATION
    if (!surgeonprofile_id || !job_id || !healthcare_id) {
      return res.status(400).json({
        message: "job_id healthcare_id and surgeonprofile_id are required"
      });
    }

    // ✅ CHECK IF A JOB APPLICATION EXISTS FOR THIS SURGEON & JOB
    const jobApp = await JobApplication.findOne({
      surgeonprofile_id,
      job_id,
      healthcare_id
    });

    if (!jobApp) {
      return res.status(404).json({
        message: "No job application found for this surgeon and job"
      });
    }

    // ❌ OPTIONAL EXTRA SAFETY
    // if (jobApp.isinterviewscheduled === true) {
    //   return res.status(400).json({
    //     message: "Interview already marked as scheduled for this job application"
    //   });
    // }

    // ✅ CORRECT DUPLICATE CHECK (INTERVIEW SCHEDULE COLLECTION)
    const alreadyScheduled = await InterviewSchedule.findOne({
      surgeonprofile_id,
      job_id
    });

    // ✅ BLOCK DUPLICATE EXECUTION
    if (alreadyScheduled) {
      return res.status(400).json({
        message: "Interview already scheduled for this surgeon"
      });
    }

    // ✅ CREATE INTERVIEW
    const interview = await InterviewSchedule.create({
      ...req.body,
      isinterviewclosed: false
    });

    // ✅ UPDATE JOB APPLICATION STATUS → INTERVIEW SCHEDULED
    await JobApplication.updateOne(
      { _id: jobApp._id },
      {
        $set: {
          isinterviewscheduled: true,           // boolean flag
          status: "interview_scheduled"        // or whatever field name you use
        }
      }
    );

    return res.status(201).json({
      message: "Interview scheduled successfully",
      data: interview
    });

  } catch (error) {
    console.error("Error in addInterviewSchedule:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};



const BASE_URL = "http://13.203.67.154:3000/";

const getAllInterviewScheduled = async (req, res) => {
  try {
    const { healthcare_id } = req.params;

    if (!healthcare_id) {
      return res.status(400).json({
        message: "healthcare_id is required in params",
      });
    }

    // ✅ Only fetch interviews where isinterviewclosed is false
    const interviews = await InterviewSchedule.find({
      healthcare_id,
      isinterviewclosed: false,
    });

    const enrichedData = await Promise.all(
      interviews.map(async (item) => {
        const profile = await surgeonprofile
          .findOne({
            profile_id: item.surgeonprofile_id,
          })
          .select("fullName profilePicture");

        return {
          ...item.toObject(),
          fullName: profile?.fullName || null,
          profilePicture: profile?.profilePicture
            ? `${BASE_URL}${profile.profilePicture}`
            : null,
        };
      })
    );

    return res.status(200).json({
      message: "Interviews fetched successfully",
      data: enrichedData,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

module.exports = { addInterviewSchedule, getAllInterviewScheduled };
