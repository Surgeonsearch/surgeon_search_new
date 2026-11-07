const express = require("express");
const router = express.Router();

const {
  getAllSurgeons,
  getAllHealthCareProfiles,
  getAllHospitalJobPosts,
  collectHealthcarePayment,
  verifyHealthcareKYC,
} = require("../controllers/admincontroller");

router.get("/surgeons", getAllSurgeons);
router.get("/healthcare", getAllHealthCareProfiles);
router.get("/joblist", getAllHospitalJobPosts);
router.post("/healthcare/:healthcare_id/collect-payment", collectHealthcarePayment);
router.put("/healthcare/:healthcare_id/kyc", verifyHealthcareKYC);

module.exports = router;
