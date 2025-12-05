const express = require("express");
const router = express.Router();
const multer = require("multer");
const upload = require("../middlewares/upload");
const { 
  createHospitalProfile, 
  getHospitalProfileById, 
  createHospitalJobPost,
  getAllHospitalJobPosts,
  getJobsByHospital,
  getHospitalJobPostforsurgeon,
  JobPostForHospitalEdit,
  eligiblecheckforjobpost,
  editHospitalProfile
} = require("../controllers/hospitalProfileController");

const textParser = multer().none();
router.post(
  "/add",
  upload.fields([{ name: "hospitalLogo", maxCount: 1 }]),
  createHospitalProfile
);
router.put(
  "/edit/:healthcare_id",
  upload.fields([{ name: "hospitalLogo", maxCount: 1 }]),
  editHospitalProfile
);

router.get("/healthcare-profile/:healthcare_id", getHospitalProfileById);
router.post("/jobpost", textParser, createHospitalJobPost);
router.get("/joblist-surgeons", getAllHospitalJobPosts);
router.get("/joblist-healthcare/:healthcare_id", getJobsByHospital);
router.get("/job-profile/:id", getHospitalJobPostforsurgeon);
router.post("/job-edit/:id", JobPostForHospitalEdit);
router.get("/job-posteligible/:id", eligiblecheckforjobpost);
module.exports = router;
