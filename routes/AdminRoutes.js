const express = require("express");
const router = express.Router();

const {
  getAllSurgeons,getAllHealthCareProfiles,getAllHospitalJobPosts
} = require("../controllers/admincontroller");

router.get("/surgeons", getAllSurgeons);
router.get("/healthcare", getAllHealthCareProfiles);
router.get("/joblist", getAllHospitalJobPosts);

module.exports = router;
