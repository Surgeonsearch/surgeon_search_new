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

// Create folders if not exist
[
  baseDir,
  profilePicDir,
  hospitalLogoDir,
  jobAppsDir,
  highestDegreeDir,
  logBookDir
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

// File filter — ACCEPT ALL FILE TYPES
const fileFilter = (req, file, cb) => {
  cb(null, true); // Always accept
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
});

module.exports = upload;
