import { useState } from "react"
import { Brain, Loader2, BookOpen, Code, Award, Map, ChevronRight, Target } from "lucide-react"
import Sidebar from "../components/Sidebar"
import api from "../services/api"
import { useToast } from "../context/ToastContext"

const TARGET_ROLES = [
  "Frontend Developer", "Backend Developer", "Full Stack Developer",
  "Data Analyst", "Data Scientist", "Machine Learning Engineer",
  "DevOps Engineer", "UI/UX Designer", "Product Manager", "Marketing Specialist",
]

const PRIORITY_COLORS = { High: "#ef4444", Medium: "#f97316", Low: "#22c55e" }
const READINESS_COLORS = { Beginner: "#ef4444", Intermediate: "#f97316", Advanced: "#22c55e" }

function Card({ children, style = {} }) {
  return (
    <div style={{ padding: "24px", borderRadius: "20px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", ...style }}>
      {children}
    </div>
  )
}

function SectionTitle({ icon, label, color = "#8b5cf6" }) {
  return (
    <h3 style={{ marginBottom: "16px", display: "flex", alignItems: "center", gap: "10px", color }}>
      {icon}
      {label}
    </h3>
  )
}

function Guidance() {
  const toast = useToast()
  const [targetRole, setTargetRole] = useState("")
  const [resumeText, setResumeText] = useState("")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  const handleGenerate = async () => {
    if (!targetRole) { toast("Please select a target role", "warning"); return }

    setLoading(true)
    setResult(null)

    try {
      const res = await api.post("/guidance/generate", {
        targetRole,
        resumeText,
        currentField: "technology",
      })
      setResult(res.data)
      toast("Career roadmap generated! 🚀", "success")
    } catch (err) {
      toast(err.response?.data?.message || "Failed to generate guidance", "error")
    } finally {
      setLoading(false)
    }
  }

  const g = result?.guidance

  return (
    <div className="dashboard">
      <Sidebar />

      <div className="dashboard-main" style={{ overflowY: "auto" }}>
        <h1>Career Guidance ✨</h1>

        {/* Input Panel */}
        <div style={{ padding: "35px", borderRadius: "28px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)", marginBottom: "36px" }}>
          <p style={{ color: "#9ca3af", marginBottom: "24px", lineHeight: 1.7 }}>
            Get a personalised AI-powered career roadmap for your target role. Optionally paste a snippet of your resume for more tailored advice.
          </p>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "20px", marginBottom: "20px" }}>
            <div>
              <label style={{ display: "block", marginBottom: "10px", color: "#9ca3af", fontSize: "14px" }}>Target Role *</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                style={{ width: "100%", padding: "16px", borderRadius: "16px", background: "#111827", color: "white", border: "1px solid rgba(255,255,255,0.15)", fontSize: "15px", outline: "none" }}
              >
                <option value="">Select your target role...</option>
                {TARGET_ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>

          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "10px", color: "#9ca3af", fontSize: "14px" }}>Resume snippet (optional — paste 200–500 words for personalised advice)</label>
            <textarea
              value={resumeText}
              onChange={(e) => setResumeText(e.target.value)}
              placeholder="Paste your skills, experience, or resume summary here..."
              style={{ width: "100%", minHeight: "110px", padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.1)", color: "white", fontSize: "14px", resize: "vertical", outline: "none" }}
            />
          </div>

          <button
            onClick={handleGenerate}
            disabled={loading}
            style={{ padding: "16px 36px", borderRadius: "16px", border: "none", background: "linear-gradient(135deg,#00d4ff,#8b5cf6,#ff00aa)", color: "white", fontWeight: 700, fontSize: "17px", cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: "12px", opacity: loading ? 0.7 : 1 }}
          >
            {loading ? <Loader2 size={20} className="spin" /> : <Brain size={20} />}
            {loading ? "Generating roadmap..." : "Generate Career Roadmap"}
          </button>
        </div>

        {/* Results */}
        {g && (
          <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>

            {/* Summary banner */}
            <Card style={{ background: "linear-gradient(135deg,rgba(139,92,246,0.15),rgba(255,0,170,0.1))", border: "1px solid rgba(139,92,246,0.3)" }}>
              <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: "16px" }}>
                <div style={{ flex: 1 }}>
                  <h2 style={{ marginBottom: "10px", fontSize: "22px" }}>Your Path to <span style={{ background: "linear-gradient(90deg,#00d4ff,#ff00aa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>{result.targetRole}</span></h2>
                  <p style={{ color: "#d1d5db", lineHeight: 1.8 }}>{g.summary}</p>
                </div>
                <div style={{ textAlign: "center" }}>
                  <div style={{ padding: "12px 24px", borderRadius: "16px", background: READINESS_COLORS[g.readinessLevel] + "22", border: `1px solid ${READINESS_COLORS[g.readinessLevel]}44` }}>
                    <p style={{ color: READINESS_COLORS[g.readinessLevel], fontWeight: 700, fontSize: "18px" }}>{g.readinessLevel}</p>
                    <p style={{ color: "#9ca3af", fontSize: "12px" }}>Readiness Level</p>
                  </div>
                  {g.timelineToReady && (
                    <p style={{ color: "#6b7280", fontSize: "13px", marginTop: "10px" }}>⏱ {g.timelineToReady}</p>
                  )}
                </div>
              </div>
            </Card>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>

              {/* Skills to learn */}
              <Card>
                <SectionTitle icon={<BookOpen size={18} />} label="Skills to Learn" color="#00d4ff" />
                {g.skillsToLearn?.map((s, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: "12px", marginBottom: "14px", padding: "12px", borderRadius: "12px", background: "rgba(255,255,255,0.03)" }}>
                    <span style={{ padding: "3px 10px", borderRadius: "99px", fontSize: "11px", fontWeight: 700, background: PRIORITY_COLORS[s.priority] + "22", color: PRIORITY_COLORS[s.priority], whiteSpace: "nowrap", marginTop: "2px" }}>{s.priority}</span>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: "14px", marginBottom: "4px" }}>{s.skill}</p>
                      <p style={{ color: "#9ca3af", fontSize: "13px", lineHeight: 1.5 }}>{s.reason}</p>
                    </div>
                  </div>
                ))}
              </Card>

              {/* Projects */}
              <Card>
                <SectionTitle icon={<Code size={18} />} label="Recommended Projects" color="#8b5cf6" />
                {g.recommendedProjects?.map((p, i) => (
                  <div key={i} style={{ marginBottom: "16px", padding: "14px", borderRadius: "12px", background: "rgba(139,92,246,0.08)", border: "1px solid rgba(139,92,246,0.15)" }}>
                    <p style={{ fontWeight: 600, marginBottom: "6px" }}>{p.name}</p>
                    <p style={{ color: "#9ca3af", fontSize: "13px", lineHeight: 1.5, marginBottom: "6px" }}>{p.description}</p>
                    <p style={{ color: "#8b5cf6", fontSize: "12px" }}>💡 {p.impact}</p>
                  </div>
                ))}
              </Card>

              {/* Certifications */}
              <Card>
                <SectionTitle icon={<Award size={18} />} label="Certifications" color="#f97316" />
                {g.certifications?.map((c, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 16px", borderRadius: "12px", background: "rgba(249,115,22,0.08)", border: "1px solid rgba(249,115,22,0.15)", marginBottom: "10px" }}>
                    <div>
                      <p style={{ fontWeight: 600, fontSize: "14px" }}>{c.name}</p>
                      <p style={{ color: "#9ca3af", fontSize: "12px" }}>{c.provider}</p>
                    </div>
                    <span style={{ color: "#6b7280", fontSize: "12px", whiteSpace: "nowrap" }}>{c.duration}</span>
                  </div>
                ))}
              </Card>

              {/* Interview topics */}
              <Card>
                <SectionTitle icon={<Target size={18} />} label="Interview Topics" color="#ef4444" />
                {g.interviewTopics?.map((t, i) => (
                  <div key={i} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "10px 0", borderBottom: i < g.interviewTopics.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                    <ChevronRight size={16} color="#ef4444" />
                    <span style={{ fontSize: "14px" }}>{t}</span>
                  </div>
                ))}
              </Card>
            </div>

            {/* Learning Roadmap */}
            {g.learningRoadmap?.length > 0 && (
              <Card>
                <SectionTitle icon={<Map size={18} />} label="Learning Roadmap" color="#22c55e" />
                <div style={{ display: "grid", gridTemplateColumns: `repeat(${g.learningRoadmap.length}, 1fr)`, gap: "16px" }}>
                  {g.learningRoadmap.map((phase, i) => (
                    <div key={i} style={{ padding: "20px", borderRadius: "16px", background: "rgba(34,197,94,0.06)", border: "1px solid rgba(34,197,94,0.15)" }}>
                      <p style={{ color: "#4ade80", fontWeight: 700, fontSize: "13px", marginBottom: "8px" }}>{phase.phase}</p>
                      <p style={{ fontWeight: 600, marginBottom: "12px", fontSize: "15px" }}>{phase.focus}</p>
                      {phase.milestones?.map((m, j) => (
                        <p key={j} style={{ color: "#9ca3af", fontSize: "13px", marginBottom: "6px", lineHeight: 1.5 }}>✓ {m}</p>
                      ))}
                    </div>
                  ))}
                </div>
              </Card>
            )}

            {/* Career paths + salary */}
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "24px" }}>
              {g.careerPaths?.length > 0 && (
                <Card>
                  <SectionTitle icon={<ChevronRight size={18} />} label="Career Progression" color="#a78bfa" />
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    {g.careerPaths.map((path, i) => (
                      <>
                        <span key={path} style={{ padding: "8px 16px", borderRadius: "99px", background: "rgba(139,92,246,0.15)", color: "#a78bfa", fontSize: "13px", fontWeight: 600 }}>{path}</span>
                        {i < g.careerPaths.length - 1 && <ChevronRight key={`arr-${i}`} size={16} color="#6b7280" />}
                      </>
                    ))}
                  </div>
                </Card>
              )}

              {g.salaryRange && (
                <Card>
                  <SectionTitle icon={<Award size={18} />} label="Salary Range (India)" color="#22c55e" />
                  <p style={{ fontSize: "20px", fontWeight: 700, color: "#4ade80" }}>{g.salaryRange}</p>
                  <p style={{ color: "#6b7280", fontSize: "13px", marginTop: "8px" }}>Approximate figures based on market data</p>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Guidance
