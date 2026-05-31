const express = require("express")
const cors = require("cors")
const mongoose = require("mongoose")
const path = require("path")
require("dotenv").config()

const authRoutes = require("./routes/authRoutes")
const uploadRoutes = require("./routes/uploadRoutes")
const jobRoutes = require("./routes/jobRoutes")
const profileRoutes = require("./routes/profileRoutes")
const resumeHistoryRoutes = require("./routes/resumeHistoryRoutes")
const guidanceRoutes = require("./routes/guidanceRoutes")

const app = express()

// ── Middleware ──────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}))
app.use(express.json({ limit: "10mb" }))
app.use(express.urlencoded({ extended: true }))

// Serve uploaded files statically
app.use("/uploads", express.static(path.join(__dirname, "uploads")))

// ── Routes ──────────────────────────────────────────────────────────────────
app.use("/api/auth", authRoutes)
app.use("/api/resume", uploadRoutes)
app.use("/api/jobs", jobRoutes)
app.use("/api/profile", profileRoutes)
app.use("/api/history", resumeHistoryRoutes)
app.use("/api/guidance", guidanceRoutes)

// Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() })
})

// ── Global error handler ────────────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error("Global error:", err.stack)
  res.status(err.status || 500).json({
    message: err.message || "Internal server error",
  })
})

// ── MongoDB + Server start ──────────────────────────────────────────────────
const PORT = process.env.PORT || 5000
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/career_portal"

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("✅ MongoDB Connected")
    app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`))
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed:", err.message)
    process.exit(1)
  })
