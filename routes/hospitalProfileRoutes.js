const express = require("express");
const router = express.Router();
const upload = require("../middlewares/upload");
const { createHospitalProfile,getHospitalProfileById } = require("../controllers/hospitalProfileController");

router.post(
  "/add",
  upload.fields([{ name: "hospitalLogo", maxCount: 1 }]),
  createHospitalProfile
);
router.get("/healthcare-profile/:healthcare_id", getHospitalProfileById);
module.exports = router;
