const InterviewSchedule = require("../models/InterviewScheduleModel")
const JobApplication = require("../models/JobApplicationmodel")
const surgeonprofile =require("../models/surgeonprofile")
const mongoose = require("mongoose")

const addInterviewSchedule = async (req, res) => {
  try {
    const {
      surgeonprofile_id,
      job_id,
      interviewDate,
      startTime,
      endTime,
      interviewMode,
      additionalInstructions,
      coordinatorName,
      coordinatorPhone,
      confirmAgreement
    } = req.body;

    // ✅ Find job application using surgeonprofile_id + job_id
    const jobapp = await JobApplication.findOne({ surgeonprofile_id, job_id });

    if (!jobapp) {
      return res.status(404).json({
        message: "No job application found for this surgeon and job"
      });
    }

    //  BLOCK RE-SCHEDULING
    if (jobapp.isinterviewscheduled === true) {
      return res.status(400).json({
        message: "Interview already scheduled for this surgeon"
      });
    }

    //  Update Job Application
    jobapp.isinterviewscheduled = true;
    jobapp.interviewDate = interviewDate;
    jobapp.startTime = startTime;
    jobapp.endTime = endTime;
    jobapp.interviewMode = interviewMode;
    jobapp.status = "interview scheduled";

    await jobapp.save();

    //  Create Interview Schedule with ALL model fields
    const interview = await InterviewSchedule.create({
      surgeonprofile_id,
      job_id,
      interviewDate,
      startTime,
      endTime,
      interviewMode,
      additionalInstructions,
      coordinatorName,
      coordinatorPhone,
      confirmAgreement,
      isinterviewclosed: false
    });

    return res.status(201).json({
      message: "Interview scheduled successfully",
      data: interview
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

const BASE_URL = "http://13.203.67.154:3000/"

const getAllInterviewScheduled = async (req, res) => {
  try {
    const { healthcare_id } = req.params

    if (!healthcare_id) {
      return res.status(400).json({
        message: "healthcare_id is required in params",
      })
    }

    // ✅ Only fetch interviews where isinterviewclosed is false
    const interviews = await InterviewSchedule.find({
      healthcare_id,
      isinterviewclosed: false
    })

    const enrichedData = await Promise.all(
      interviews.map(async (item) => {
        const profile = await surgeonprofile.findOne({
          profile_id: item.surgeonprofile_id
        }).select("fullName profilePicture")

        return {
          ...item.toObject(),
          fullName: profile?.fullName || null,
          profilePicture: profile?.profilePicture
            ? `${BASE_URL}${profile.profilePicture}`
            : null,
        }
      })
    )

    return res.status(200).json({
      message: "Interviews fetched successfully",
      data: enrichedData,
    })
  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message,
    })
  }
}

module.exports = { addInterviewSchedule,getAllInterviewScheduled };
