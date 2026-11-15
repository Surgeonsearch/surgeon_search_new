const express = require("express");
const router = express.Router();
const multer = require("multer");
const upload = require("../middlewares/upload");
const authenticate = require("../middlewares/authenticate");
const authorizeRoles = require("../middlewares/authorizeRoles");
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
// router.post("/add", upload.fields([{ name: "hospitalLogo", maxCount: 1 }]), createHospitalProfile);
router.post(
  "/add",
  authenticate,
  authorizeRoles("Healthcare Organizations", "Admin"),
  upload.fields([{ name: "hospitalLogo", maxCount: 1 }]),
  createHospitalProfile
);
// router.put("/edit/:healthcare_id", upload.fields([{ name: "hospitalLogo", maxCount: 1 }]), editHospitalProfile);
router.put(
  "/edit/:healthcare_id",
  authenticate,
  authorizeRoles("Healthcare Organizations", "Admin"),
  upload.fields([{ name: "hospitalLogo", maxCount: 1 }]),
  editHospitalProfile
);

// router.get("/healthcare-profile/:healthcare_id", getHospitalProfileById);
router.get(
  "/healthcare-profile/:healthcare_id",
  authenticate,
  authorizeRoles("Healthcare Organizations", "Admin"),
  getHospitalProfileById
);
// router.post("/jobpost", textParser, createHospitalJobPost);
router.post(
  "/jobpost",
  authenticate,
  authorizeRoles("Healthcare Organizations"),
  textParser,
  createHospitalJobPost
);
// router.get("/joblist-surgeons", getAllHospitalJobPosts);
router.get(
  "/joblist-surgeons",
  authenticate,
  authorizeRoles("Surgeon"),
  getAllHospitalJobPosts
);
// router.get("/joblist-healthcare/:healthcare_id", getJobsByHospital);
router.get(
  "/joblist-healthcare/:healthcare_id",
  authenticate,
  authorizeRoles("Healthcare Organizations", "Admin"),
  getJobsByHospital
);
// router.get("/job-profile/:id", getHospitalJobPostforsurgeon);
router.get(
  "/job-profile/:id",
  authenticate,
  authorizeRoles("Surgeon", "Healthcare Organizations", "Admin"),
  getHospitalJobPostforsurgeon
);
// router.post("/job-edit/:id", JobPostForHospitalEdit);
router.post(
  "/job-edit/:id",
  authenticate,
  authorizeRoles("Healthcare Organizations"),
  JobPostForHospitalEdit
);
// router.get("/job-posteligible/:id", eligiblecheckforjobpost);
router.get(
  "/job-posteligible/:id",
  authenticate,
  authorizeRoles("Healthcare Organizations", "Admin"),
  eligiblecheckforjobpost
);
module.exports = router;
