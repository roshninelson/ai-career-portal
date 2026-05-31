const express = require("express")
const multer = require("multer")
const path = require("path")
const fs = require("fs")
const router = express.Router()

const { analyseResume, analyseJDFile } = require("../controllers/resumeController")
const { protect } = require("../middleware/authMiddleware")

// Ensure uploads dir exists
const uploadsDir = path.join(__dirname, "../uploads")
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => cb(null, Date.now() + "-" + file.originalname.replace(/\s+/g, "_")),
})

const pdfFilter = (req, file, cb) => {
  if (file.mimetype === "application/pdf") cb(null, true)
  else cb(new Error("Only PDF files are allowed"), false)
}

const upload = multer({ storage, fileFilter: pdfFilter, limits: { fileSize: 10 * 1024 * 1024 } })

// Optional auth middleware — attaches req.user if token present, but doesn't block
const optionalAuth = async (req, res, next) => {
  const auth = req.headers.authorization
  if (auth?.startsWith("Bearer ")) {
    try {
      const jwt = require("jsonwebtoken")
      const User = require("../models/User")
      const decoded = jwt.verify(auth.split(" ")[1], process.env.JWT_SECRET)
      req.user = await User.findById(decoded.id).select("-password")
    } catch (_) {}
  }
  next()
}

// Main resume analyse route — accepts resume PDF + optional JD PDF
router.post(
  "/analyse",
  optionalAuth,
  upload.fields([{ name: "resume", maxCount: 1 }, { name: "jd", maxCount: 1 }]),
  analyseResume
)

// Legacy route (keeps old frontend working)
router.post(
  "/upload",
  optionalAuth,
  upload.single("resume"),
  analyseResume
)

// Parse a JD PDF and return its text
router.post("/parse-jd", upload.single("jd"), analyseJDFile)

module.exports = router
