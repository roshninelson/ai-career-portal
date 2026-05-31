const express = require("express")
const router = express.Router()
const { getJobs, getJob, createJob, updateJob, deleteJob, getJobStats } = require("../controllers/jobController")
const { protect } = require("../middleware/authMiddleware")

router.use(protect) // All job routes require auth

router.get("/stats", getJobStats)
router.route("/").get(getJobs).post(createJob)
router.route("/:id").get(getJob).put(updateJob).delete(deleteJob)

module.exports = router
