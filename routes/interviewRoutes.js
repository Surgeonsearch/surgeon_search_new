const express = require("express");
const router = express.Router();

const { addInterviewSchedule,getAllInterviewScheduled,editInterviewScheduleByParams } = require("../controllers/InterviewScheduleController");

router.post("/schedule-Interview", addInterviewSchedule);
router.get("/Interview-list/:healthcare_id", getAllInterviewScheduled);
router.put(
  "/interview-edit/:surgeonprofile_id/:job_id",
  editInterviewScheduleByParams
);
module.exports = router;
