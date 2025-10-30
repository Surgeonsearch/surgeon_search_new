const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Base upload directory
const baseDir = path.join(__dirname, "../uploads");

// Ensure base folders exist
const profilePicDir = path.join(baseDir, "profile_pictures");
const cvDir = path.join(baseDir, "cvs");

[baseDir, profilePicDir, cvDir].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
});

// Dynamic storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Save profile pictures and CVs in different folders
    if (file.fieldname === "profilePicture") {
      cb(null, profilePicDir);
    } else if (file.fieldname === "cv") {
      cb(null, cvDir);
    } else {
      cb(null, baseDir); // fallback
    }
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

// File filter (allow only images or documents)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowedTypes.test(ext)) {
    cb(null, true);
  } else {
    cb(new Error("Only JPG, PNG, PDF, DOC, or DOCX files are allowed"));
  }
};

// Multer upload middleware
const upload = multer({
  storage,
  fileFilter,
});

module.exports = upload;
