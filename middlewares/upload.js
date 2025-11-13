const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Base upload directory
const baseDir = path.join(__dirname, "../uploads");

// New folder for job applications (CV uploads)
const jobAppsDir = path.join(baseDir, "job_applications");

// Other upload folders
const profilePicDir = path.join(baseDir, "profile_pictures");
const cvDir = path.join(baseDir, "cvs");
const hospitalLogoDir = path.join(baseDir, "hospital_logos");

// Create folders if not exist
[baseDir, profilePicDir, cvDir, hospitalLogoDir, jobAppsDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Dynamic storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "profilePicture") {
      cb(null, profilePicDir);
    } 
    else if (file.fieldname === "cv") {
      cb(null, jobAppsDir);   // CV for job application saved here
    } 
    else if (file.fieldname === "hospitalLogo") {
      cb(null, hospitalLogoDir);
    } 
    else {
      cb(null, baseDir);
    }
  },

  filename: (req, file, cb) => {
    const safeName = file.originalname
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9_.-]/g, "");

    const uniqueName = `${Date.now()}_${safeName}`;
    cb(null, uniqueName);
  },
});

// File filter
const fileFilter = (req, file, cb) => {
  const allowedExt = /jpeg|jpg|png|pdf|doc|docx/;
  const ext = path.extname(file.originalname).toLowerCase();
  const mime = file.mimetype;

  if (allowedExt.test(ext) || allowedExt.test(mime)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG, PDF, DOC, or DOCX files are allowed"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB max
});

module.exports = upload;
