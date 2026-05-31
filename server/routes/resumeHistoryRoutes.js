const express = require("express")
const router = express.Router()
const { getHistory, getHistoryEntry, deleteHistoryEntry } = require("../controllers/resumeHistoryController")
const { protect } = require("../middleware/authMiddleware")

router.use(protect)

router.get("/", getHistory)
router.get("/:id", getHistoryEntry)
router.delete("/:id", deleteHistoryEntry)

module.exports = router
