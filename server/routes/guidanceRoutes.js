const express = require("express")
const router = express.Router()
const { generateGuidance } = require("../controllers/guidanceController")
const { protect } = require("../middleware/authMiddleware")

router.post("/generate", protect, generateGuidance)

module.exports = router
