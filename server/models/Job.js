const mongoose = require("mongoose")

const JOB_STATUSES = ["Wishlist", "Applied", "Assessment", "Interview", "Offer", "Rejected"]

const jobSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    companyName: { type: String, required: true, trim: true },
    jobTitle: { type: String, required: true, trim: true },
    location: { type: String, default: "", trim: true },
    jobLink: { type: String, default: "" },
    status: { type: String, enum: JOB_STATUSES, default: "Wishlist" },
    dateApplied: { type: Date, default: null },
    notes: { type: String, default: "" },
  },
  { timestamps: true }
)

module.exports = mongoose.model("Job", jobSchema)
