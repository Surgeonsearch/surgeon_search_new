const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const { applyForJob,getAppliedJobsBySurgeon,getAppliedJobsByJobId,getAppliedJobsByHealthcare,editAppliedJobsBySurgeonAndJobId } = require("../controllers/jobApplicationcontroller");

router.post(
  "/apply",
  upload.fields([
    { name: "cvResume", maxCount: 1 },
    { name: "cv", maxCount: 1 }
  ]),
  applyForJob
)

router.get("/applied-jobs/:surgeonprofile_id", getAppliedJobsBySurgeon);
router.get("/applied-jobs/specific-jobs/:job_id", getAppliedJobsByJobId);
router.post("/applied-jobs/jobs-edit/:surgeonprofile_id/:job_id", editAppliedJobsBySurgeonAndJobId );
router.get("/applied-jobs/overall-jobs-healthcare/:healthcare_id", getAppliedJobsByHealthcare);
module.exports = router;
