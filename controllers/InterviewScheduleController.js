const InterviewSchedule = require("../models/InterviewScheduleModel")
const JobApplication = require("../models/JobApplicationmodel")

const addInterviewSchedule = async (req, res) => {
  try {
    const { healthcare_id, interviewDate, startTime, endTime, interviewMode } = req.body

    const jobapp = await JobApplication.findOne({ healthcare_id })

    if (!jobapp) {
      return res.status(404).json({
        message: "No job application found for this healthcare id"
      })
    }

    jobapp.isinterviewscheduled = true
    jobapp.interviewDate = interviewDate
    jobapp.startTime = startTime
    jobapp.endTime = endTime
    jobapp.interviewMode = interviewMode
    jobapp.status = "interview scheduled"

    await jobapp.save()

    const interview = await InterviewSchedule.create(req.body)

    return res.status(201).json({
      message: "Interview scheduled successfully",
      data: interview
    })

  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message
    })
  }
}

const getAllInterviewScheduled = async (req, res) => {
  try {
    const { healthcare_id } = req.params;

    if (!healthcare_id) {
      return res.status(400).json({
        message: "healthcare_id is required in params"
      });
    }

    const interviews = await InterviewSchedule.find({
      healthcare_id: healthcare_id
    });

    return res.status(200).json({
      message: "Interviews fetched successfully",
      data: interviews
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server error",
      error: error.message
    });
  }
};

module.exports = { addInterviewSchedule,getAllInterviewScheduled };
