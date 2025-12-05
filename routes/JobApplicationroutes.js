const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const { applyForJob,getAppliedJobsBySurgeon,getAppliedJobsByJobId,getAppliedJobsByHealthcare,editAppliedJobsByJobId} = require("../controllers/jobApplicationcontroller");

router.post(
  "/apply",
  upload.single("cvResume"),
  applyForJob
)

router.get("/applied-jobs/:surgeonprofile_id", getAppliedJobsBySurgeon);
router.get("/applied-jobs/specific-jobs/:job_id", getAppliedJobsByJobId);
router.post("/applied-jobs/jobs-edit/:healthcare_id", editAppliedJobsByJobId);
router.get("/applied-jobs/overall-jobs-healthcare/:healthcare_id", getAppliedJobsByHealthcare);
module.exports = router;
