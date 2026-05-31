const Job = require("../models/Job")

// ── GET all jobs for user (with search / filter / sort) ─────────────────────
const getJobs = async (req, res) => {
  try {
    const { search = "", status = "", sort = "-createdAt" } = req.query

    const query = { user: req.user._id }

    if (status) query.status = status

    if (search) {
      query.$or = [
        { companyName: { $regex: search, $options: "i" } },
        { jobTitle: { $regex: search, $options: "i" } },
        { location: { $regex: search, $options: "i" } },
      ]
    }

    const jobs = await Job.find(query).sort(sort)
    res.json({ jobs })
  } catch (err) {
    console.error("getJobs error:", err)
    res.status(500).json({ message: "Failed to fetch jobs" })
  }
}

// ── GET single job ──────────────────────────────────────────────────────────
const getJob = async (req, res) => {
  try {
    const job = await Job.findOne({ _id: req.params.id, user: req.user._id })
    if (!job) return res.status(404).json({ message: "Job not found" })
    res.json({ job })
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch job" })
  }
}

// ── CREATE job ──────────────────────────────────────────────────────────────
const createJob = async (req, res) => {
  try {
    const { companyName, jobTitle, location, jobLink, status, dateApplied, notes } = req.body

    if (!companyName || !jobTitle) {
      return res.status(400).json({ message: "Company name and job title are required" })
    }

    const job = await Job.create({
      user: req.user._id,
      companyName,
      jobTitle,
      location,
      jobLink,
      status: status || "Wishlist",
      dateApplied: dateApplied || null,
      notes,
    })

    res.status(201).json({ job })
  } catch (err) {
    console.error("createJob error:", err)
    res.status(500).json({ message: "Failed to create job" })
  }
}

// ── UPDATE job ──────────────────────────────────────────────────────────────
const updateJob = async (req, res) => {
  try {
    const job = await Job.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    )

    if (!job) return res.status(404).json({ message: "Job not found" })
    res.json({ job })
  } catch (err) {
    res.status(500).json({ message: "Failed to update job" })
  }
}

// ── DELETE job ──────────────────────────────────────────────────────────────
const deleteJob = async (req, res) => {
  try {
    const job = await Job.findOneAndDelete({ _id: req.params.id, user: req.user._id })
    if (!job) return res.status(404).json({ message: "Job not found" })
    res.json({ message: "Job deleted" })
  } catch (err) {
    res.status(500).json({ message: "Failed to delete job" })
  }
}

// ── GET dashboard stats ─────────────────────────────────────────────────────
const getJobStats = async (req, res) => {
  try {
    const userId = req.user._id

    const [statusCounts, recentJobs] = await Promise.all([
      Job.aggregate([
        { $match: { user: userId } },
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]),
      Job.find({ user: userId }).sort("-createdAt").limit(5),
    ])

    const stats = {
      total: 0,
      Wishlist: 0,
      Applied: 0,
      Assessment: 0,
      Interview: 0,
      Offer: 0,
      Rejected: 0,
    }

    statusCounts.forEach(({ _id, count }) => {
      stats[_id] = count
      stats.total += count
    })

    res.json({ stats, recentJobs })
  } catch (err) {
    console.error("getJobStats error:", err)
    res.status(500).json({ message: "Failed to fetch stats" })
  }
}

module.exports = { getJobs, getJob, createJob, updateJob, deleteJob, getJobStats }
