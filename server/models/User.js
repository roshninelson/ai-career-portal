const mongoose = require("mongoose")
const bcrypt = require("bcryptjs")

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    title: { type: String, default: "" },
    bio: { type: String, default: "" },
    location: { type: String, default: "" },
    github: { type: String, default: "" },
    linkedin: { type: String, default: "" },
    website: { type: String, default: "" },
    skills: [{ type: String }],
    totalResumes: { type: Number, default: 0 },
    totalAnalyses: { type: Number, default: 0 },
  },
  { timestamps: true }
)

// Express 5 compatible — no next() callback, just return the promise
userSchema.pre("save", async function () {
  if (!this.isModified("password")) return
  this.password = await bcrypt.hash(this.password, 10)
})

userSchema.methods.matchPassword = async function (plain) {
  return bcrypt.compare(plain, this.password)
}

module.exports = mongoose.model("User", userSchema)
