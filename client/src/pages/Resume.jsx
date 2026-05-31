import { useState } from "react"
import { Upload, CheckCircle, XCircle, AlertTriangle, Loader2, FileText, Target, Zap } from "lucide-react"
import Sidebar from "../components/Sidebar"
import CircularScore from "../components/CircularScore"
import api from "../services/api"
import { useToast } from "../context/ToastContext"

const FIELDS = ["technology", "business", "marketing", "design", "medical"]

const TARGET_ROLES = [
  "Frontend Developer", "Backend Developer", "Full Stack Developer",
  "Data Analyst", "Data Scientist", "Machine Learning Engineer",
  "DevOps Engineer", "UI/UX Designer", "Product Manager", "Marketing Specialist",
]

function TagList({ items, color }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginTop: "10px" }}>
      {items.map((item, i) => (
        <span key={i} style={{ padding: "5px 12px", borderRadius: "99px", fontSize: "13px", background: color + "22", color, border: `1px solid ${color}44` }}>
          {item}
        </span>
      ))}
    </div>
  )
}

function Resume() {
  const toast = useToast()

  const [resumeFile, setResumeFile] = useState(null)
  const [jdFile, setJdFile] = useState(null)
  const [jdText, setJdText] = useState("")
  const [jdMode, setJdMode] = useState("none") // "none" | "text" | "file"
  const [field, setField] = useState("technology")
  const [targetRole, setTargetRole] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [activeTab, setActiveTab] = useState("field")

  const handleAnalyse = async () => {
    if (!resumeFile) { toast("Please select a resume PDF", "warning"); return }

    setLoading(true)
    setResult(null)

    try {
      const formData = new FormData()
      formData.append("resume", resumeFile)
      formData.append("field", field)
      formData.append("targetRole", targetRole)
      formData.append("jdText", jdMode === "text" ? jdText : "")

      if (jdMode === "file" && jdFile) {
        formData.append("jd", jdFile)
      }

      const res = await api.post("/resume/analyse", formData)
      setResult(res.data)
      toast("Resume analysed successfully! 🚀", "success")
      setActiveTab("field")
    } catch (err) {
      toast(err.response?.data?.message || "Analysis failed", "error")
    } finally {
      setLoading(false)
    }
  }

  const tabBtn = (id, label, icon) => (
    <button
      onClick={() => setActiveTab(id)}
      style={{
        padding: "10px 20px",
        borderRadius: "12px",
        border: "none",
        background: activeTab === id ? "linear-gradient(135deg,#8b5cf6,#ff00aa)" : "rgba(255,255,255,0.06)",
        color: "white",
        cursor: "pointer",
        fontWeight: 600,
        fontSize: "14px",
        display: "flex",
        alignItems: "center",
        gap: "8px",
        transition: ".2s",
      }}
    >
      {icon}
      {label}
    </button>
  )

  return (
    <div className="dashboard">
      <Sidebar />

      <div className="dashboard-main" style={{ overflowY: "auto" }}>
        <h1>Resume Analyzer 🚀</h1>

        {/* ── Upload Panel ── */}
        <div style={{ padding: "35px", borderRadius: "28px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", marginBottom: "30px" }}>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "24px" }}>

            {/* Resume file */}
            <div>
              <label style={{ display: "block", marginBottom: "10px", color: "#9ca3af", fontSize: "14px" }}>Resume PDF *</label>
              <label style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px 20px", borderRadius: "16px", border: "2px dashed rgba(139,92,246,0.4)", cursor: "pointer", background: resumeFile ? "rgba(139,92,246,0.1)" : "rgba(255,255,255,0.03)", transition: ".2s" }}>
                <FileText size={20} color="#8b5cf6" />
                <span style={{ fontSize: "14px", color: resumeFile ? "#d1d5db" : "#6b7280" }}>
                  {resumeFile ? resumeFile.name : "Click to upload resume"}
                </span>
                <input type="file" accept=".pdf" onChange={(e) => setResumeFile(e.target.files[0])} style={{ display: "none" }} />
              </label>
            </div>

            {/* Target Field */}
            <div>
              <label style={{ display: "block", marginBottom: "10px", color: "#9ca3af", fontSize: "14px" }}>Target Field</label>
              <select
                value={field}
                onChange={(e) => setField(e.target.value)}
                style={{ width: "100%", padding: "16px", borderRadius: "16px", background: "#111827", color: "white", border: "1px solid rgba(255,255,255,0.15)", fontSize: "15px", outline: "none" }}
              >
                {FIELDS.map((f) => (
                  <option key={f} value={f}>{f.charAt(0).toUpperCase() + f.slice(1)}</option>
                ))}
              </select>
            </div>

            {/* Target Role */}
            <div>
              <label style={{ display: "block", marginBottom: "10px", color: "#9ca3af", fontSize: "14px" }}>Target Role (optional — enables Role Readiness)</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                style={{ width: "100%", padding: "16px", borderRadius: "16px", background: "#111827", color: "white", border: "1px solid rgba(255,255,255,0.15)", fontSize: "15px", outline: "none" }}
              >
                <option value="">No role analysis</option>
                {TARGET_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>

            {/* JD Mode */}
            <div>
              <label style={{ display: "block", marginBottom: "10px", color: "#9ca3af", fontSize: "14px" }}>Job Description (optional — enables ATS match)</label>
              <div style={{ display: "flex", gap: "8px" }}>
                {["none", "text", "file"].map((m) => (
                  <button key={m} onClick={() => setJdMode(m)}
                    style={{ flex: 1, padding: "10px", borderRadius: "12px", border: "none", background: jdMode === m ? "rgba(139,92,246,0.3)" : "rgba(255,255,255,0.05)", color: jdMode === m ? "#a78bfa" : "#6b7280", cursor: "pointer", fontSize: "13px", fontWeight: 600 }}>
                    {m === "none" ? "Skip" : m === "text" ? "Paste" : "Upload"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* JD text input */}
          {jdMode === "text" && (
            <textarea
              placeholder="Paste the job description here..."
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              style={{ width: "100%", minHeight: "120px", padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "white", fontSize: "14px", resize: "vertical", outline: "none", marginBottom: "16px" }}
            />
          )}

          {/* JD file input */}
          {jdMode === "file" && (
            <label style={{ display: "flex", alignItems: "center", gap: "12px", padding: "16px 20px", borderRadius: "16px", border: "2px dashed rgba(0,212,255,0.4)", cursor: "pointer", background: jdFile ? "rgba(0,212,255,0.1)" : "rgba(255,255,255,0.03)", marginBottom: "16px" }}>
              <Upload size={20} color="#00d4ff" />
              <span style={{ fontSize: "14px", color: jdFile ? "#d1d5db" : "#6b7280" }}>
                {jdFile ? jdFile.name : "Click to upload JD PDF"}
              </span>
              <input type="file" accept=".pdf" onChange={(e) => setJdFile(e.target.files[0])} style={{ display: "none" }} />
            </label>
          )}

          <button
            onClick={handleAnalyse}
            disabled={loading}
            style={{ padding: "16px 36px", borderRadius: "16px", border: "none", background: "linear-gradient(135deg,#00d4ff,#8b5cf6,#ff00aa)", color: "white", fontWeight: 700, fontSize: "17px", cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: "12px", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? <Loader2 size={20} className="spin" /> : <Zap size={20} />}
            {loading ? "Analysing..." : "Analyse Resume"}
          </button>
        </div>

        {/* ── Results ── */}
        {result && (
          <div>
            {/* Score row */}
            <div style={{ display: "flex", gap: "30px", flexWrap: "wrap", marginBottom: "30px" }}>
              <CircularScore score={result.score} size={130} label="Resume Score" color="auto" />
              {result.jdAnalysis && <CircularScore score={result.jdAnalysis.atsScore} size={130} label="ATS Match" color="#00d4ff" />}
              {result.roleAnalysis && <CircularScore score={result.roleAnalysis.roleScore} size={130} label="Role Readiness" color="#ff00aa" />}
            </div>

            {/* Tabs */}
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "24px" }}>
              {tabBtn("field", "Field Analysis", <FileText size={16} />)}
              {result.jdAnalysis && tabBtn("jd", "JD Match", <Target size={16} />)}
              {result.roleAnalysis && tabBtn("role", "Role Readiness", <Zap size={16} />)}
            </div>

            {/* Tab content */}
            <div style={{ padding: "35px", borderRadius: "28px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>

              {/* Field Analysis tab */}
              {activeTab === "field" && (
                <div>
                  <div style={{ display: "flex", gap: "12px", marginBottom: "24px", flexWrap: "wrap" }}>
                    <span style={{ padding: "8px 18px", borderRadius: "99px", background: "rgba(96,165,250,0.2)", color: "#60a5fa", fontSize: "14px" }}>
                      Selected: {result.selectedField}
                    </span>
                    <span style={{ padding: "8px 18px", borderRadius: "99px", background: "rgba(34,197,94,0.2)", color: "#22c55e", fontSize: "14px" }}>
                      Detected: {result.detectedField}
                    </span>
                  </div>

                  {result.warning && (
                    <div style={{ padding: "18px", borderRadius: "16px", background: "rgba(127,29,29,0.4)", border: "1px solid #7f1d1d", marginBottom: "24px", display: "flex", gap: "12px" }}>
                      <AlertTriangle size={20} color="#fca5a5" style={{ flexShrink: 0, marginTop: 2 }} />
                      <p style={{ color: "#fca5a5", lineHeight: 1.7 }}>{result.warning}</p>
                    </div>
                  )}

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                    <div>
                      <h3 style={{ color: "#22c55e", marginBottom: "16px", display: "flex", gap: "8px", alignItems: "center" }}>
                        <CheckCircle size={18} /> Strengths ✅
                      </h3>
                      {result.strengths.map((s, i) => (
                        <div key={i} style={{ display: "flex", gap: "10px", marginBottom: "12px", alignItems: "flex-start" }}>
                          <CheckCircle size={16} color="#22c55e" style={{ flexShrink: 0, marginTop: 3 }} />
                          <span style={{ lineHeight: 1.6, fontSize: "15px" }}>{s}</span>
                        </div>
                      ))}
                    </div>

                    <div>
                      <h3 style={{ color: "#f97316", marginBottom: "16px", display: "flex", gap: "8px", alignItems: "center" }}>
                        <XCircle size={18} /> Suggestions 🚀
                      </h3>
                      {result.suggestions.map((s, i) => (
                        <div key={i} style={{ display: "flex", gap: "10px", marginBottom: "12px", alignItems: "flex-start" }}>
                          <XCircle size={16} color="#f97316" style={{ flexShrink: 0, marginTop: 3 }} />
                          <span style={{ lineHeight: 1.6, fontSize: "15px" }}>{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ marginTop: "28px", padding: "24px", borderRadius: "18px", background: "rgba(15,23,42,0.8)", border: "1px solid rgba(255,255,255,0.08)" }}>
                    <h3 style={{ marginBottom: "12px" }}>💡 Recruiter Feedback</h3>
                    <p style={{ lineHeight: 1.8, color: "#d1d5db" }}>{result.feedback}</p>
                  </div>
                </div>
              )}

              {/* JD Match tab */}
              {activeTab === "jd" && result.jdAnalysis && (
                <div>
                  <h3 style={{ marginBottom: "20px", fontSize: "22px" }}>ATS Match Analysis</h3>
                  <p style={{ color: "#9ca3af", marginBottom: "24px" }}>
                    Matched <strong style={{ color: "white" }}>{result.jdAnalysis.matchedKeywords.length}</strong> of{" "}
                    <strong style={{ color: "white" }}>{result.jdAnalysis.totalJDKeywords}</strong> key JD terms
                  </p>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
                    <div>
                      <h4 style={{ color: "#22c55e", marginBottom: "12px" }}>✓ Matched Keywords</h4>
                      <TagList items={result.jdAnalysis.matchedKeywords} color="#22c55e" />
                    </div>
                    <div>
                      <h4 style={{ color: "#ef4444", marginBottom: "12px" }}>✗ Missing Keywords</h4>
                      <TagList items={result.jdAnalysis.missingKeywords} color="#ef4444" />
                      {result.jdAnalysis.missingKeywords.length > 0 && (
                        <p style={{ marginTop: "16px", color: "#9ca3af", fontSize: "13px", lineHeight: 1.7 }}>
                          Tip: Naturally incorporate these missing terms into your resume to boost your ATS score.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Role Readiness tab */}
              {activeTab === "role" && result.roleAnalysis && (
                <div>
                  <h3 style={{ marginBottom: "20px", fontSize: "22px" }}>Role Readiness: {targetRole}</h3>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px", marginBottom: "28px" }}>
                    <div>
                      <h4 style={{ color: "#22c55e", marginBottom: "12px" }}>✓ Skills You Have</h4>
                      <TagList items={result.roleAnalysis.matchedRequired} color="#22c55e" />
                      {result.roleAnalysis.matchedNice.length > 0 && (
                        <>
                          <h5 style={{ color: "#8b5cf6", margin: "16px 0 8px", fontSize: "13px" }}>Bonus Skills</h5>
                          <TagList items={result.roleAnalysis.matchedNice} color="#8b5cf6" />
                        </>
                      )}
                    </div>
                    <div>
                      <h4 style={{ color: "#ef4444", marginBottom: "12px" }}>✗ Missing Required Skills</h4>
                      <TagList items={result.roleAnalysis.missingRequired} color="#ef4444" />
                    </div>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "20px" }}>
                    <div style={{ padding: "20px", borderRadius: "16px", background: "rgba(255,255,255,0.04)" }}>
                      <h4 style={{ color: "#00d4ff", marginBottom: "12px", fontSize: "14px" }}>📁 Suggested Projects</h4>
                      {result.roleAnalysis.suggestedProjects.map((p, i) => (
                        <p key={i} style={{ fontSize: "13px", color: "#d1d5db", marginBottom: "8px", lineHeight: 1.5 }}>• {p}</p>
                      ))}
                    </div>
                    <div style={{ padding: "20px", borderRadius: "16px", background: "rgba(255,255,255,0.04)" }}>
                      <h4 style={{ color: "#f97316", marginBottom: "12px", fontSize: "14px" }}>🎓 Certifications</h4>
                      {result.roleAnalysis.suggestedCerts.map((c, i) => (
                        <p key={i} style={{ fontSize: "13px", color: "#d1d5db", marginBottom: "8px", lineHeight: 1.5 }}>• {c}</p>
                      ))}
                    </div>
                    <div style={{ padding: "20px", borderRadius: "16px", background: "rgba(255,255,255,0.04)" }}>
                      <h4 style={{ color: "#22c55e", marginBottom: "12px", fontSize: "14px" }}>📚 Tech to Learn</h4>
                      {result.roleAnalysis.techToLearn.map((t, i) => (
                        <p key={i} style={{ fontSize: "13px", color: "#d1d5db", marginBottom: "8px", lineHeight: 1.5 }}>• {t}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Resume
