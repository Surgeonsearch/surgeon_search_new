const express = require("express");
const router = express.Router();

const { addInterviewSchedule,getAllInterviewScheduled } = require("../controllers/InterviewScheduleController");

router.post("/schedule-Interview", addInterviewSchedule);
router.get("/Interview-list/:healthcare_id", getAllInterviewScheduled);
module.exports = router;
