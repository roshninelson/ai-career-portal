const User = require("../models/User")
const ResumeHistory = require("../models/ResumeHistory")
const Job = require("../models/Job")

// ── GET profile with live stats ─────────────────────────────────────────────
const getProfile = async (req, res) => {
  try {
    const [user, resumeCount, jobCount] = await Promise.all([
      User.findById(req.user._id).select("-password"),
      ResumeHistory.countDocuments({ user: req.user._id }),
      Job.countDocuments({ user: req.user._id }),
    ])

    const recentAnalyses = await ResumeHistory.find({ user: req.user._id })
      .sort("-createdAt")
      .limit(3)
      .select("originalName score selectedField createdAt")

    res.json({
      user: { ...user.toObject(), password: undefined },
      stats: {
        totalResumes: resumeCount,
        totalJobs: jobCount,
      },
      recentAnalyses,
    })
  } catch (err) {
    console.error("getProfile error:", err)
    res.status(500).json({ message: "Failed to fetch profile" })
  }
}

// ── UPDATE profile ──────────────────────────────────────────────────────────
const updateProfile = async (req, res) => {
  try {
    const allowedFields = ["name", "title", "bio", "location", "github", "linkedin", "website", "skills"]
    const updates = {}

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field]
    })

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select("-password")

    res.json({ user })
  } catch (err) {
    console.error("updateProfile error:", err)
    res.status(500).json({ message: "Failed to update profile" })
  }
}

// ── CHANGE password ─────────────────────────────────────────────────────────
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Both passwords are required" })
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters" })
    }

    const user = await User.findById(req.user._id)
    const match = await user.matchPassword(currentPassword)

    if (!match) {
      return res.status(401).json({ message: "Current password is incorrect" })
    }

    user.password = newPassword
    await user.save()

    res.json({ message: "Password updated successfully" })
  } catch (err) {
    res.status(500).json({ message: "Failed to change password" })
  }
}

module.exports = { getProfile, updateProfile, changePassword }
