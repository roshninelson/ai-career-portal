const ResumeHistory = require("../models/ResumeHistory")
const User = require("../models/User")

// ── GET all history for user ────────────────────────────────────────────────
const getHistory = async (req, res) => {
  try {
    const history = await ResumeHistory.find({ user: req.user._id }).sort("-createdAt")
    res.json({ history })
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch history" })
  }
}

// ── GET single history entry ────────────────────────────────────────────────
const getHistoryEntry = async (req, res) => {
  try {
    const entry = await ResumeHistory.findOne({ _id: req.params.id, user: req.user._id })
    if (!entry) return res.status(404).json({ message: "Entry not found" })
    res.json({ entry })
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch entry" })
  }
}

// ── DELETE history entry ────────────────────────────────────────────────────
const deleteHistoryEntry = async (req, res) => {
  try {
    const entry = await ResumeHistory.findOneAndDelete({ _id: req.params.id, user: req.user._id })
    if (!entry) return res.status(404).json({ message: "Entry not found" })

    // Decrement user counter
    await User.findByIdAndUpdate(req.user._id, { $inc: { totalAnalyses: -1, totalResumes: -1 } })

    res.json({ message: "Entry deleted" })
  } catch (err) {
    res.status(500).json({ message: "Failed to delete entry" })
  }
}

module.exports = { getHistory, getHistoryEntry, deleteHistoryEntry }
