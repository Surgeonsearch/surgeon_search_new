const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const { applyForJob,getAppliedJobsBySurgeon,getAppliedJobsByJobId,getAppliedJobsByHealthcare} = require("../controllers/jobApplicationcontroller");

router.post("/apply", upload.single("cv"), applyForJob);
router.get("/applied-jobs/:surgeonprofile_id", getAppliedJobsBySurgeon);
router.get("/applied-jobs/specific-jobs/:job_id", getAppliedJobsByJobId);
router.get("/applied-jobs/overall-jobs-healthcare/:healthcare_id", getAppliedJobsByHealthcare);
module.exports = router;
