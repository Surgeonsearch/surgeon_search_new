const InterviewSchedule = require("../models/InterviewScheduleModel");
const JobApplication = require("../models/JobApplicationmodel");
const surgeonprofile = require("../models/surgeonprofile");
const mongoose = require("mongoose");
const { sendToUser } = require("../utils/sendNotification");

const addInterviewSchedule = async (req, res) => {
  try {
    const { surgeonprofile_id, job_id, healthcare_id } = req.body;

    // ✅ REQUIRED VALIDATION
    if (!surgeonprofile_id || !job_id || !healthcare_id) {
      return res.status(400).json({
        message: "job_id healthcare_id and surgeonprofile_id are required"
      });
    }

    // ✅ CHECK IF JOB APPLICATION EXISTS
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

    // ✅ DUPLICATE INTERVIEW CHECK
    const alreadyScheduled = await InterviewSchedule.findOne({
      surgeonprofile_id,
      job_id
    });

    if (alreadyScheduled) {
      return res.status(400).json({
        message: "Interview already scheduled for this surgeon"
      });
    }

    // ✅ CREATE INTERVIEW (TAKES ALL FROM req.body)
    const interview = await InterviewSchedule.create({
      ...req.body,
      isinterviewclosed: false
    });

    // ✅ UPDATE JOB APPLICATION STATUS + SAVE TIMING
    await JobApplication.updateOne(
      { _id: jobApp._id },
      {
        $set: {
          isinterviewscheduled: true,
          status: "interview scheduled",
          interviewDate: req.body.interviewDate,
          startTime: req.body.startTime,
          endTime: req.body.endTime
        }
      }
    );

    // 🔔 PUSH NOTIFICATION: Notify surgeon that interview is scheduled
    try {
      const interviewDate = req.body.interviewDate
        ? new Date(req.body.interviewDate).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric'
          })
        : '';
      const timeStr = req.body.startTime ? ` at ${req.body.startTime}` : '';

      await sendToUser(
        surgeonprofile_id,
        'Interview Scheduled! 📅',
        `Your interview has been scheduled${interviewDate ? ' on ' + interviewDate : ''}${timeStr}. Please check the details.`,
        { type: 'interview_scheduled', job_id: String(job_id) }
      );
    } catch (notifErr) {
      console.error("Notification error (non-blocking):", notifErr.message);
    }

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



const BASE_URL = "http://13.203.194.88:3000/";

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

const editInterviewScheduleByParams = async (req, res) => {
  try {
    const { surgeonprofile_id, job_id } = req.params;

    // ✅ PARAMS VALIDATION
    if (!surgeonprofile_id || !job_id) {
      return res.status(400).json({
        message: "surgeonprofile_id and job_id are required"
      });
    }

    // ✅ FIND & UPDATE INTERVIEW USING PARAMS
    const updatedInterview = await InterviewSchedule.findOneAndUpdate(
      { surgeonprofile_id, job_id },   // find condition
      { $set: req.body },              // update data
      { new: true }                    // return updated doc
    );

    if (!updatedInterview) {
      return res.status(404).json({
        message: "No interview found for this surgeon and job"
      });
    }

    // 🔔 PUSH NOTIFICATION: Notify surgeon that interview is rescheduled
    try {
      const interviewDate = req.body.interviewDate
        ? new Date(req.body.interviewDate).toLocaleDateString('en-IN', {
            day: 'numeric', month: 'short', year: 'numeric'
          })
        : '';
      const timeStr = req.body.startTime ? ` at ${req.body.startTime}` : '';

      await sendToUser(
        surgeonprofile_id,
        'Interview Rescheduled 🔄',
        `Your interview has been rescheduled${interviewDate ? ' to ' + interviewDate : ''}${timeStr}. Please check the updated details.`,
        { type: 'interview_rescheduled', job_id: String(job_id) }
      );
    } catch (notifErr) {
      console.error("Notification error (non-blocking):", notifErr.message);
    }

    return res.status(200).json({
      message: "Interview updated successfully",
      data: updatedInterview
    });

  } catch (error) {
    console.error("Error in editInterviewScheduleByParams:", error);
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

module.exports = { addInterviewSchedule, getAllInterviewScheduled,editInterviewScheduleByParams };
