const jwt = require("jsonwebtoken")
const User = require("../models/User")

const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" })

const userPayload = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  title: user.title,
  bio: user.bio,
  location: user.location,
  github: user.github,
  linkedin: user.linkedin,
  website: user.website,
  skills: user.skills,
  totalResumes: user.totalResumes,
  totalAnalyses: user.totalAnalyses,
  createdAt: user.createdAt,
})

const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body

    console.log("Register attempt:", { name, email, passwordLen: password?.length })
    console.log("JWT_SECRET set:", !!process.env.JWT_SECRET)

    if (!name || !email || !password) {
      return res.status(400).json({ message: "All fields are required" })
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" })
    }

    const existing = await User.findOne({ email })
    if (existing) {
      return res.status(400).json({ message: "Email already registered" })
    }

    const user = await User.create({ name, email, password })
    console.log("User created:", user._id)

    const token = signToken(user._id)
    console.log("Token signed OK")

    res.status(201).json({ token, user: userPayload(user) })
  } catch (err) {
    console.error("Register error name:", err.name)
    console.error("Register error message:", err.message)
    console.error("Register error stack:", err.stack)
    res.status(500).json({ message: err.message || "Server error during registration" })
  }
}

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" })
    }
    const user = await User.findOne({ email })
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid email or password" })
    }
    const token = signToken(user._id)
    res.json({ token, user: userPayload(user) })
  } catch (err) {
    console.error("Login error:", err.message)
    res.status(500).json({ message: err.message || "Server error during login" })
  }
}

const getMe = async (req, res) => {
  res.json({ user: userPayload(req.user) })
}

module.exports = { registerUser, loginUser, getMe }