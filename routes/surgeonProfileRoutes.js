const express = require("express");
const router = express.Router();
const {createProfile,profileinfo} = require("../controllers/surgeonProfileController");
const upload = require("../middlewares/upload");
// Allow both profilePicture and cv uploads
router.post(
  "/create-profile",
  upload.fields([
    { name: "profilePicture", maxCount: 1 },
    { name: "cv", maxCount: 1 },
    { name: "highestDegree", maxCount: 1 },
    { name: "uploadLogBook", maxCount: 1 },
  ]),
  createProfile
);
router.get("/profile-info/:profile_id", profileinfo);
module.exports = router;
