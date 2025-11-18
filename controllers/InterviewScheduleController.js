const InterviewSchedule = require("../models/InterviewScheduleModel");

const addInterviewSchedule = async (req, res) => {
  try {
    const interview = await InterviewSchedule.create(req.body);

    return res.status(201).json({
      message: "Interview scheduled successfully.",
      data: interview
    });

  } catch (error) {
    return res.status(500).json({
      message: "Server error.",
      error: error.message
    });
  }
};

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
