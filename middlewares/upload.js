const multer = require("multer")
const path = require("path")
const fs = require("fs")

const baseDir = path.join(__dirname, "../uploads")
const jobAppsDir = path.join(baseDir, "job_applications")
const profilePicDir = path.join(baseDir, "profile_pictures")
const hospitalLogoDir = path.join(baseDir, "hospital_logos")
const highestDegreeDir = path.join(baseDir, "highest_degree_pdfs")
const logBookDir = path.join(baseDir, "log_books")
const cvResumeApplyDir = path.join(baseDir, "cvresumeinjobapply")

const folders = [
  baseDir,
  profilePicDir,
  hospitalLogoDir,
  jobAppsDir,
  highestDegreeDir,
  logBookDir,
  cvResumeApplyDir
]

folders.forEach((dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true })
  }
})

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (file.fieldname === "profilePicture") return cb(null, profilePicDir)
    if (file.fieldname === "cvResume") return cb(null, cvResumeApplyDir)
    if (file.fieldname === "cv") return cb(null, jobAppsDir)
    if (file.fieldname === "highestDegree") return cb(null, highestDegreeDir)
    if (file.fieldname === "uploadLogBook") return cb(null, logBookDir)
    if (file.fieldname === "hospitalLogo") return cb(null, hospitalLogoDir)
    return cb(null, baseDir)
  },

  filename: function (req, file, cb) {
    const safeName = file.originalname
      .replace(/\s+/g, "_")
      .replace(/[^a-zA-Z0-9_.-]/g, "")
    const unique = Date.now() + "_" + safeName
    cb(null, unique)
  }
})

// ✅ ONLY profilePicture restricted to images
const fileFilter = function (req, file, cb) {
  const imageTypes = ["image/jpeg", "image/png", "image/webp"]

  if (file.fieldname === "profilePicture") {
    if (!imageTypes.includes(file.mimetype)) {
      return cb(new Error("Only image files allowed for profilePicture"))
    }
  }

  // ✅ ALL other fields allow any file type
  cb(null, true)
}

const upload = multer({
  storage: storage,
  fileFilter: fileFilter,
  limits: { fileSize: 50 * 1024 * 1024 }
})

module.exports = upload
