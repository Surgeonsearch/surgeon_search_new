const multer = require("multer")
const path = require("path")
const fs = require("fs")

// Base upload directory
const baseDir = path.join(__dirname, "../uploads")

// New folder for job applications
const jobAppsDir = path.join(baseDir, "job_applications")

// Other upload folders
const profilePicDir = path.join(baseDir, "profile_pictures")
const cvDir = path.join(baseDir, "cvs")
const hospitalLogoDir = path.join(baseDir, "hospital_logos")
const highestDegreeDir = path.join(baseDir, "highest_degree_pdfs")
const logBookDir = path.join(baseDir, "log_books")

// Create folders if not exist
;[
  baseDir,
  profilePicDir,
  cvDir,
  hospitalLogoDir,
  jobAppsDir,
  highestDegreeDir,
  logBookDir
].forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
})

// Dynamic storage setup
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === "profilePicture") {
      cb(null, profilePicDir)
    } else if (file.fieldname === "cv") {
      cb(null, jobAppsDir)
    } else if (file.fieldname === "highestDegree") {
      cb(null, highestDegreeDir)
    } else if (file.fieldname === "uploadLogBook") {
      cb(null, logBookDir)
    } else if (file.fieldname === "hospitalLogo") {
      cb(null, hospitalLogoDir)
    } else {
      cb(null, baseDir)
    }
  },

  filename: (req, file, cb) => {
    const safeName = file.originalname
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9_.-]/g, "")

    const uniqueName = `${Date.now()}_${safeName}`
    cb(null, uniqueName)
  }
})

// Field wise file type validation
const fileFilter = (req, file, cb) => {
  const imageExt = /jpeg|jpg|png/
  const docExt = /pdf|doc|docx/

  const ext = path.extname(file.originalname).toLowerCase()
  const mime = file.mimetype

  // Profile Picture only images
  if (file.fieldname === "profilePicture") {
    if (imageExt.test(ext) && mime.startsWith("image")) {
      return cb(null, true)
    } else {
      return cb(new Error("Only JPG or PNG allowed for profilePicture"), false)
    }
  }

  // cv highestDegree uploadLogBook only documents
  if (
    file.fieldname === "cv" ||
    file.fieldname === "highestDegree" ||
    file.fieldname === "uploadLogBook"
  ) {
    if (docExt.test(ext)) {
      return cb(null, true)
    } else {
      return cb(
        new Error("Only PDF DOC DOCX allowed for CV Highest Degree Log Book"),
        false
      )
    }
  }

  return cb(new Error("Invalid file type"), false)
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 10 * 1024 * 1024 }
})

module.exports = upload
