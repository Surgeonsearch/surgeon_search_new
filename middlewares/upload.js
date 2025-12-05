const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Base upload directory
const baseDir = path.join(__dirname, "../uploads");

// Upload subfolders
const jobAppsDir = path.join(baseDir, "job_applications");
const profilePicDir = path.join(baseDir, "profile_pictures");
const hospitalLogoDir = path.join(baseDir, "hospital_logos");
const highestDegreeDir = path.join(baseDir, "highest_degree_pdfs");
const logBookDir = path.join(baseDir, "log_books");

//  NEW FOLDER FOR CV RESUME
const cvResumeApplyDir = path.join(baseDir, "cvresumeinjobapply");

// Create folders if not exist
[
  baseDir,
  profilePicDir,
  hospitalLogoDir,
  jobAppsDir,
  highestDegreeDir,
  logBookDir,
  cvResumeApplyDir   //  NEW FOLDER CREATED
].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Multer storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "profilePicture") {
      cb(null, profilePicDir);

    // ❗ CV upload for job apply
    } else if (file.fieldname === "cvResume") {
      cb(null, cvResumeApplyDir);

    } else if (file.fieldname === "cv") {
      cb(null, jobAppsDir);

    } else if (file.fieldname === "highestDegree") {
      cb(null, highestDegreeDir);

    } else if (file.fieldname === "uploadLogBook") {
      cb(null, logBookDir);

    } else if (file.fieldname === "hospitalLogo") {
      cb(null, hospitalLogoDir);

    } else {
      cb(null, baseDir);
    }
  },

  filename: (req, file, cb) => {
    const safeName = file.originalname
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9_.-]/g, "");

    const uniqueName = `${Date.now()}_${safeName}`;
    cb(null, uniqueName);
  }
});

// File Filter
const fileFilter = (req, file, cb) => {
  if (file.fieldname === "profilePicture") {
    const allowedImages = /jpg|jpeg|png|webp/;
    const ext = path.extname(file.originalname).toLowerCase();

    if (!allowedImages.test(ext)) {
      return cb(new Error("Only image files allowed for profilePicture"));
    }
  }

  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

module.exports = upload;
