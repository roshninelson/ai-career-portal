const mongoose = require("mongoose")

const resumeHistorySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    filename: { type: String, required: true },
    originalName: { type: String, required: true },
    selectedField: { type: String, default: "general" },
    detectedField: { type: String, default: "general" },
    score: { type: Number, default: 0 },
    strengths: [{ type: String }],
    suggestions: [{ type: String }],
    feedback: { type: String, default: "" },
    warning: { type: String, default: "" },
    // JD match extras
    jdMatchScore: { type: Number, default: null },
    matchedKeywords: [{ type: String }],
    missingKeywords: [{ type: String }],
    // Target role extras
    targetRole: { type: String, default: null },
    roleScore: { type: Number, default: null },
  },
  { timestamps: true }
)

module.exports = mongoose.model("ResumeHistory", resumeHistorySchema)
