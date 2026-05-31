import { useState, useEffect } from "react"
import {
  User, Edit2, Save, X, Lock, Trash2, Eye, Loader2,
  Github, Linkedin, Globe, MapPin, Briefcase, FileText, Star
} from "lucide-react"
import Sidebar from "../components/Sidebar"
import api from "../services/api"
import { useAuth } from "../context/AuthContext"
import { useToast } from "../context/ToastContext"

const inputStyle = {
  width: "100%", padding: "14px 16px", borderRadius: "12px",
  background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)",
  color: "white", fontSize: "15px", outline: "none",
}

function Section({ title, children }) {
  return (
    <div style={{ padding: "30px", borderRadius: "24px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", marginBottom: "24px" }}>
      <h3 style={{ fontSize: "20px", fontWeight: 700, marginBottom: "24px" }}>{title}</h3>
      {children}
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: "16px" }}>
      <label style={{ display: "block", marginBottom: "8px", color: "#9ca3af", fontSize: "13px", fontWeight: 500 }}>{label}</label>
      {children}
    </div>
  )
}

function Profile() {
  const { user, updateUser } = useAuth()
  const toast = useToast()

  const [profileData, setProfileData] = useState(null)
  const [stats, setStats] = useState({ totalResumes: 0, totalJobs: 0 })
  const [history, setHistory] = useState([])
  const [loadingPage, setLoadingPage] = useState(true)

  // Edit profile state
  const [editMode, setEditMode] = useState(false)
  const [form, setForm] = useState({})
  const [savingProfile, setSavingProfile] = useState(false)

  // Password change
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" })
  const [savingPw, setSavingPw] = useState(false)
  const [showPwSection, setShowPwSection] = useState(false)

  // Resume history
  const [deletingId, setDeletingId] = useState(null)
  const [viewEntry, setViewEntry] = useState(null)

  useEffect(() => {
    fetchAll()
  }, [])

  const fetchAll = async () => {
    setLoadingPage(true)
    try {
      const [profRes, histRes] = await Promise.all([
        api.get("/profile"),
        api.get("/history"),
      ])
      setProfileData(profRes.data.user)
      setStats(profRes.data.stats)
      setHistory(histRes.data.history)
      setForm(buildForm(profRes.data.user))
    } catch {
      toast("Failed to load profile", "error")
    } finally {
      setLoadingPage(false)
    }
  }

  const buildForm = (u) => ({
    name: u.name || "",
    title: u.title || "",
    bio: u.bio || "",
    location: u.location || "",
    github: u.github || "",
    linkedin: u.linkedin || "",
    website: u.website || "",
    skills: Array.isArray(u.skills) ? u.skills.join(", ") : "",
  })

  const f = (field) => (e) => setForm((p) => ({ ...p, [field]: e.target.value }))
  const pw = (field) => (e) => setPwForm((p) => ({ ...p, [field]: e.target.value }))

  const handleSaveProfile = async () => {
    setSavingProfile(true)
    try {
      const payload = {
        ...form,
        skills: form.skills.split(",").map((s) => s.trim()).filter(Boolean),
      }
      const res = await api.put("/profile", payload)
      setProfileData(res.data.user)
      updateUser(res.data.user)
      setEditMode(false)
      toast("Profile updated! ✅", "success")
    } catch (err) {
      toast(err.response?.data?.message || "Failed to update profile", "error")
    } finally {
      setSavingProfile(false)
    }
  }

  const handleChangePassword = async () => {
    if (!pwForm.currentPassword || !pwForm.newPassword) {
      toast("All password fields are required", "warning"); return
    }
    if (pwForm.newPassword !== pwForm.confirmPassword) {
      toast("New passwords do not match", "warning"); return
    }
    if (pwForm.newPassword.length < 6) {
      toast("New password must be at least 6 characters", "warning"); return
    }

    setSavingPw(true)
    try {
      await api.put("/profile/password", {
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      })
      toast("Password changed successfully! 🔒", "success")
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" })
      setShowPwSection(false)
    } catch (err) {
      toast(err.response?.data?.message || "Failed to change password", "error")
    } finally {
      setSavingPw(false)
    }
  }

  const handleDeleteHistory = async (id) => {
    setDeletingId(id)
    try {
      await api.delete(`/history/${id}`)
      setHistory((prev) => prev.filter((h) => h._id !== id))
      setStats((s) => ({ ...s, totalResumes: Math.max(0, s.totalResumes - 1) }))
      toast("Analysis deleted", "info")
    } catch {
      toast("Failed to delete", "error")
    } finally {
      setDeletingId(null)
    }
  }

  const scoreColor = (s) => s >= 80 ? "#22c55e" : s >= 60 ? "#f97316" : "#ef4444"

  if (loadingPage) {
    return (
      <div className="dashboard">
        <Sidebar />
        <div className="dashboard-main" style={{ display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ textAlign: "center" }}>
            <Loader2 size={48} className="spin" style={{ marginBottom: "20px" }} />
            <p style={{ color: "#9ca3af" }}>Loading profile...</p>
          </div>
        </div>
      </div>
    )
  }

  const p = profileData || user

  return (
    <div className="dashboard">
      <Sidebar />

      <div className="dashboard-main" style={{ overflowY: "auto" }}>
        <h1>Profile 👤</h1>

        {/* ── Profile Header Card ── */}
        <div style={{ padding: "36px", borderRadius: "28px", background: "linear-gradient(135deg,rgba(139,92,246,0.15),rgba(255,0,170,0.08))", border: "1px solid rgba(139,92,246,0.3)", marginBottom: "28px", display: "flex", alignItems: "flex-start", gap: "28px", flexWrap: "wrap" }}>
          {/* Avatar */}
          <div style={{ width: "90px", height: "90px", borderRadius: "50%", background: "linear-gradient(135deg,#8b5cf6,#ff00aa)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "36px", fontWeight: 800, flexShrink: 0 }}>
            {p?.name?.charAt(0).toUpperCase()}
          </div>

          {/* Info */}
          <div style={{ flex: 1 }}>
            <h2 style={{ fontSize: "28px", fontWeight: 800, marginBottom: "4px" }}>{p?.name}</h2>
            {p?.title && <p style={{ color: "#a78bfa", fontWeight: 600, marginBottom: "6px" }}>{p.title}</p>}
            <p style={{ color: "#9ca3af", marginBottom: "12px" }}>{p?.email}</p>
            {p?.bio && <p style={{ color: "#d1d5db", lineHeight: 1.7, marginBottom: "12px" }}>{p.bio}</p>}

            <div style={{ display: "flex", gap: "16px", flexWrap: "wrap" }}>
              {p?.location && (
                <span style={{ display: "flex", alignItems: "center", gap: "6px", color: "#9ca3af", fontSize: "14px" }}>
                  <MapPin size={14} /> {p.location}
                </span>
              )}
              {p?.github && (
                <a href={p.github} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: "6px", color: "#9ca3af", fontSize: "14px", textDecoration: "none" }}>
                  <Github size={14} /> GitHub
                </a>
              )}
              {p?.linkedin && (
                <a href={p.linkedin} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: "6px", color: "#60a5fa", fontSize: "14px", textDecoration: "none" }}>
                  <Linkedin size={14} /> LinkedIn
                </a>
              )}
              {p?.website && (
                <a href={p.website} target="_blank" rel="noreferrer" style={{ display: "flex", alignItems: "center", gap: "6px", color: "#34d399", fontSize: "14px", textDecoration: "none" }}>
                  <Globe size={14} /> Website
                </a>
              )}
            </div>

            {/* Skills */}
            {p?.skills?.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "14px" }}>
                {p.skills.map((s, i) => (
                  <span key={i} style={{ padding: "4px 12px", borderRadius: "99px", background: "rgba(139,92,246,0.2)", color: "#a78bfa", fontSize: "12px", fontWeight: 600 }}>
                    {s}
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Stats */}
          <div style={{ display: "flex", gap: "16px" }}>
            <div style={{ textAlign: "center", padding: "20px 24px", borderRadius: "18px", background: "rgba(255,255,255,0.06)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", justifyContent: "center", marginBottom: "6px" }}>
                <FileText size={18} color="#00d4ff" />
                <span style={{ fontSize: "28px", fontWeight: 800, color: "#00d4ff" }}>{stats.totalResumes}</span>
              </div>
              <p style={{ color: "#9ca3af", fontSize: "12px" }}>Resumes</p>
            </div>
            <div style={{ textAlign: "center", padding: "20px 24px", borderRadius: "18px", background: "rgba(255,255,255,0.06)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", justifyContent: "center", marginBottom: "6px" }}>
                <Briefcase size={18} color="#ff00aa" />
                <span style={{ fontSize: "28px", fontWeight: 800, color: "#ff00aa" }}>{stats.totalJobs}</span>
              </div>
              <p style={{ color: "#9ca3af", fontSize: "12px" }}>Jobs</p>
            </div>
          </div>
        </div>

        {/* ── Edit Profile ── */}
        <Section title={
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span>Edit Profile ✏️</span>
            {!editMode ? (
              <button onClick={() => setEditMode(true)}
                style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "12px", border: "none", background: "rgba(139,92,246,0.2)", color: "#a78bfa", cursor: "pointer", fontSize: "14px", fontWeight: 600 }}>
                <Edit2 size={15} /> Edit
              </button>
            ) : (
              <div style={{ display: "flex", gap: "10px" }}>
                <button onClick={handleSaveProfile} disabled={savingProfile}
                  style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg,#8b5cf6,#ff00aa)", color: "white", cursor: "pointer", fontSize: "14px", fontWeight: 600 }}>
                  {savingProfile ? <Loader2 size={15} className="spin" /> : <Save size={15} />}
                  Save
                </button>
                <button onClick={() => { setEditMode(false); setForm(buildForm(p)) }}
                  style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 18px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "white", cursor: "pointer", fontSize: "14px" }}>
                  <X size={15} /> Cancel
                </button>
              </div>
            )}
          </div>
        }>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <Field label="Full Name">
              <input style={inputStyle} value={form.name || ""} onChange={f("name")} disabled={!editMode} />
            </Field>
            <Field label="Professional Title">
              <input style={inputStyle} placeholder="e.g. Full Stack Developer" value={form.title || ""} onChange={f("title")} disabled={!editMode} />
            </Field>
            <Field label="Location">
              <input style={inputStyle} placeholder="e.g. Bangalore, India" value={form.location || ""} onChange={f("location")} disabled={!editMode} />
            </Field>
            <Field label="GitHub URL">
              <input style={inputStyle} placeholder="https://github.com/username" value={form.github || ""} onChange={f("github")} disabled={!editMode} />
            </Field>
            <Field label="LinkedIn URL">
              <input style={inputStyle} placeholder="https://linkedin.com/in/username" value={form.linkedin || ""} onChange={f("linkedin")} disabled={!editMode} />
            </Field>
            <Field label="Website / Portfolio">
              <input style={inputStyle} placeholder="https://yoursite.com" value={form.website || ""} onChange={f("website")} disabled={!editMode} />
            </Field>
          </div>
          <Field label="Skills (comma-separated)">
            <input style={inputStyle} placeholder="e.g. React, Python, Machine Learning, SQL" value={form.skills || ""} onChange={f("skills")} disabled={!editMode} />
          </Field>
          <Field label="Bio">
            <textarea style={{ ...inputStyle, minHeight: "90px", resize: "vertical" }} placeholder="Tell recruiters about yourself..." value={form.bio || ""} onChange={f("bio")} disabled={!editMode} />
          </Field>
        </Section>

        {/* ── Change Password ── */}
        <Section title={
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <span>Security 🔒</span>
            <button onClick={() => setShowPwSection((v) => !v)}
              style={{ display: "flex", alignItems: "center", gap: "8px", padding: "10px 20px", borderRadius: "12px", border: "none", background: "rgba(239,68,68,0.15)", color: "#f87171", cursor: "pointer", fontSize: "14px", fontWeight: 600 }}>
              <Lock size={15} /> Change Password
            </button>
          </div>
        }>
          {!showPwSection ? (
            <p style={{ color: "#6b7280", fontSize: "14px" }}>Click "Change Password" to update your login credentials.</p>
          ) : (
            <div style={{ maxWidth: "420px" }}>
              <Field label="Current Password">
                <input type="password" style={inputStyle} placeholder="Enter current password" value={pwForm.currentPassword} onChange={pw("currentPassword")} />
              </Field>
              <Field label="New Password">
                <input type="password" style={inputStyle} placeholder="Enter new password (min 6 chars)" value={pwForm.newPassword} onChange={pw("newPassword")} />
              </Field>
              <Field label="Confirm New Password">
                <input type="password" style={inputStyle} placeholder="Repeat new password" value={pwForm.confirmPassword} onChange={pw("confirmPassword")} />
              </Field>
              <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
                <button onClick={handleChangePassword} disabled={savingPw}
                  style={{ display: "flex", alignItems: "center", gap: "8px", padding: "12px 24px", borderRadius: "12px", border: "none", background: "linear-gradient(135deg,#8b5cf6,#ff00aa)", color: "white", cursor: "pointer", fontWeight: 700, fontSize: "15px" }}>
                  {savingPw ? <Loader2 size={16} className="spin" /> : <Save size={16} />}
                  Update Password
                </button>
                <button onClick={() => { setShowPwSection(false); setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" }) }}
                  style={{ padding: "12px 20px", borderRadius: "12px", border: "1px solid rgba(255,255,255,0.1)", background: "transparent", color: "white", cursor: "pointer", fontSize: "14px" }}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </Section>

        {/* ── Resume History ── */}
        <Section title="Resume Analysis History 📋">
          {history.length === 0 ? (
            <p style={{ color: "#6b7280", fontSize: "14px" }}>No analyses yet. <a href="/resume" style={{ color: "#8b5cf6" }}>Analyse your resume →</a></p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {history.map((entry) => (
                <div key={entry._id}
                  style={{ display: "flex", alignItems: "center", gap: "16px", padding: "18px 22px", borderRadius: "16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)" }}>

                  {/* Score ring */}
                  <div style={{ width: "52px", height: "52px", borderRadius: "50%", border: `3px solid ${scoreColor(entry.score)}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "14px", color: scoreColor(entry.score), flexShrink: 0 }}>
                    {entry.score}
                  </div>

                  {/* Details */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: 600, fontSize: "15px", marginBottom: "3px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {entry.originalName}
                    </p>
                    <p style={{ color: "#9ca3af", fontSize: "13px" }}>
                      {entry.selectedField} · {new Date(entry.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      {entry.jdMatchScore != null && ` · ATS ${entry.jdMatchScore}%`}
                      {entry.targetRole && ` · ${entry.targetRole}`}
                    </p>
                  </div>

                  {/* Actions */}
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button onClick={() => setViewEntry(viewEntry?._id === entry._id ? null : entry)}
                      style={{ padding: "8px", borderRadius: "10px", background: "rgba(139,92,246,0.15)", color: "#a78bfa", border: "none", cursor: "pointer" }}>
                      <Eye size={16} />
                    </button>
                    <button onClick={() => handleDeleteHistory(entry._id)} disabled={deletingId === entry._id}
                      style={{ padding: "8px", borderRadius: "10px", background: "rgba(239,68,68,0.15)", color: "#f87171", border: "none", cursor: "pointer" }}>
                      {deletingId === entry._id ? <Loader2 size={16} className="spin" /> : <Trash2 size={16} />}
                    </button>
                  </div>
                </div>
              ))}

              {/* Inline expanded view */}
              {viewEntry && (
                <div style={{ padding: "28px", borderRadius: "20px", background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.25)", marginTop: "4px" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
                    <h4 style={{ fontSize: "17px", fontWeight: 700 }}>{viewEntry.originalName}</h4>
                    <button onClick={() => setViewEntry(null)} style={{ background: "none", border: "none", color: "#9ca3af", cursor: "pointer" }}><X size={18} /></button>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
                    <div>
                      <p style={{ color: "#22c55e", fontWeight: 600, marginBottom: "10px" }}>✅ Strengths</p>
                      {viewEntry.strengths?.map((s, i) => (
                        <p key={i} style={{ fontSize: "13px", color: "#d1d5db", marginBottom: "6px", lineHeight: 1.6 }}>• {s}</p>
                      ))}
                    </div>
                    <div>
                      <p style={{ color: "#f97316", fontWeight: 600, marginBottom: "10px" }}>🚀 Suggestions</p>
                      {viewEntry.suggestions?.map((s, i) => (
                        <p key={i} style={{ fontSize: "13px", color: "#d1d5db", marginBottom: "6px", lineHeight: 1.6 }}>• {s}</p>
                      ))}
                    </div>
                  </div>

                  {viewEntry.feedback && (
                    <div style={{ marginTop: "16px", padding: "16px", borderRadius: "14px", background: "rgba(0,0,0,0.3)" }}>
                      <p style={{ color: "#9ca3af", fontSize: "13px", lineHeight: 1.7 }}>{viewEntry.feedback}</p>
                    </div>
                  )}

                  {viewEntry.matchedKeywords?.length > 0 && (
                    <div style={{ marginTop: "16px" }}>
                      <p style={{ color: "#00d4ff", fontWeight: 600, marginBottom: "8px", fontSize: "14px" }}>✓ JD Matched Keywords</p>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        {viewEntry.matchedKeywords.map((kw, i) => (
                          <span key={i} style={{ padding: "3px 10px", borderRadius: "99px", background: "rgba(34,197,94,0.15)", color: "#4ade80", fontSize: "12px" }}>{kw}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </Section>
      </div>
    </div>
  )
}

export default Profile
