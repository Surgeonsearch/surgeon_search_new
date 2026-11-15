const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const authenticate = require("../middlewares/authenticate");
const authorizeRoles = require("../middlewares/authorizeRoles");
const { applyForJob,getAppliedJobsBySurgeon,getAppliedJobsByJobId,getAppliedJobsByHealthcare,editAppliedJobsBySurgeonAndJobId } = require("../controllers/jobApplicationcontroller");

router.post(
  "/apply",
  authenticate,
  authorizeRoles("Surgeon"),
  upload.fields([
    { name: "cvResume", maxCount: 1 },
    { name: "cv", maxCount: 1 }
  ]),
  applyForJob
)

router.get("/applied-jobs/:surgeonprofile_id", authenticate, getAppliedJobsBySurgeon);
router.get("/applied-jobs/specific-jobs/:job_id", authenticate, getAppliedJobsByJobId);
router.put("/applied-jobs/jobs-edit/:surgeonprofile_id/:job_id", authenticate, editAppliedJobsBySurgeonAndJobId );
router.get("/applied-jobs/overall-jobs-healthcare/:healthcare_id", authenticate, getAppliedJobsByHealthcare);
module.exports = router;
