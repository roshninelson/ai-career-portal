import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { FileText, Briefcase, Brain, User, TrendingUp, Award, Clock } from "lucide-react"
import Sidebar from "../components/Sidebar"
import api from "../services/api"

const STATUS_COLORS = {
  Applied: "#3b82f6",
  Interview: "#8b5cf6",
  Offer: "#22c55e",
  Rejected: "#ef4444",
  Assessment: "#f97316",
  Wishlist: "#6b7280",
}

function MiniBar({ label, value, max, color }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0
  return (
    <div style={{ marginBottom: "14px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
        <span style={{ fontSize: "13px", color: "#d1d5db" }}>{label}</span>
        <span style={{ fontSize: "13px", fontWeight: 600, color }}>{value}</span>
      </div>
      <div style={{ height: "6px", background: "rgba(255,255,255,0.08)", borderRadius: "99px", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${pct}%`, background: color, borderRadius: "99px", transition: "width 0.8s ease" }} />
      </div>
    </div>
  )
}

function SkeletonCard() {
  return (
    <div style={{ padding: "40px", borderRadius: "28px", background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.06)" }}>
      <div style={{ height: "60px", width: "80px", background: "rgba(255,255,255,0.06)", borderRadius: "8px", marginBottom: "12px" }} />
      <div style={{ height: "16px", width: "120px", background: "rgba(255,255,255,0.06)", borderRadius: "8px" }} />
    </div>
  )
}

function Dashboard() {
  const [jobStats, setJobStats] = useState(null)
  const [recentJobs, setRecentJobs] = useState([])
  const [recentAnalyses, setRecentAnalyses] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [jobRes, histRes] = await Promise.all([
          api.get("/jobs/stats"),
          api.get("/history"),
        ])
        setJobStats(jobRes.data.stats)
        setRecentJobs(jobRes.data.recentJobs)
        setRecentAnalyses(histRes.data.history.slice(0, 4))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [])

  const statCards = jobStats
    ? [
        { label: "Total Applications", value: jobStats.total, color: "#00d4ff", gradient: "linear-gradient(135deg,#00d4ff33,#0044ff22)" },
        { label: "Interviews", value: jobStats.Interview, color: "#8b5cf6", gradient: "linear-gradient(135deg,#8b5cf633,#ff00aa22)" },
        { label: "Offers", value: jobStats.Offer, color: "#22c55e", gradient: "linear-gradient(135deg,#22c55e33,#16a34a22)" },
        { label: "Rejected", value: jobStats.Rejected, color: "#ef4444", gradient: "linear-gradient(135deg,#ef444433,#b91c1c22)" },
      ]
    : []

  return (
    <div className="dashboard">
      <Sidebar />

      <div className="dashboard-main">
        <h1>Dashboard ✨</h1>

        {/* STAT CARDS */}
        <div className="stats-grid">
          {loading
            ? [1, 2, 3, 4].map((i) => <SkeletonCard key={i} />)
            : statCards.map((s, i) => (
                <div
                  key={i}
                  className="stat-card"
                  style={{ background: s.gradient, borderColor: s.color + "33" }}
                >
                  <h2 style={{ color: s.color, fontSize: "56px" }}>{s.value}</h2>
                  <p style={{ color: "#d1d5db" }}>{s.label}</p>
                </div>
              ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "30px", marginBottom: "40px" }}>

          {/* Application Status Chart */}
          <div style={{ padding: "30px", borderRadius: "24px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <h3 style={{ marginBottom: "24px", fontSize: "20px" }}>Application Status</h3>
            {loading ? (
              <div style={{ color: "#6b7280" }}>Loading...</div>
            ) : jobStats?.total === 0 ? (
              <p style={{ color: "#6b7280" }}>No applications yet. <Link to="/jobs" style={{ color: "#8b5cf6" }}>Add your first job →</Link></p>
            ) : (
              Object.entries(STATUS_COLORS).map(([status, color]) => (
                <MiniBar key={status} label={status} value={jobStats?.[status] || 0} max={jobStats?.total || 1} color={color} />
              ))
            )}
          </div>

          {/* Resume History */}
          <div style={{ padding: "30px", borderRadius: "24px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <h3 style={{ marginBottom: "24px", fontSize: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
              <TrendingUp size={20} color="#8b5cf6" /> Resume Score Trend
            </h3>
            {loading ? (
              <div style={{ color: "#6b7280" }}>Loading...</div>
            ) : recentAnalyses.length === 0 ? (
              <p style={{ color: "#6b7280" }}>No analyses yet. <Link to="/resume" style={{ color: "#8b5cf6" }}>Analyse your resume →</Link></p>
            ) : (
              recentAnalyses.map((a, i) => (
                <div key={a._id} style={{ display: "flex", alignItems: "center", gap: "14px", marginBottom: "16px", padding: "14px", borderRadius: "14px", background: "rgba(255,255,255,0.04)" }}>
                  <div style={{ width: "48px", height: "48px", borderRadius: "50%", background: a.score >= 80 ? "#22c55e22" : a.score >= 60 ? "#f9731622" : "#ef444422", border: `2px solid ${a.score >= 80 ? "#22c55e" : a.score >= 60 ? "#f97316" : "#ef4444"}`, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: "14px", color: a.score >= 80 ? "#22c55e" : a.score >= 60 ? "#f97316" : "#ef4444" }}>
                    {a.score}
                  </div>
                  <div>
                    <p style={{ fontWeight: 500, fontSize: "14px" }}>{a.originalName}</p>
                    <p style={{ fontSize: "12px", color: "#6b7280" }}>{new Date(a.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* FEATURE CARDS */}
        <div className="feature-grid">
          <div className="feature-card">
            <FileText size={55} />
            <h2>Resume Analyzer</h2>
            <p>Upload your resume and get AI-powered feedback, ATS score, and JD match analysis.</p>
            <Link to="/resume"><button>Analyze Resume</button></Link>
          </div>

          <div className="feature-card">
            <Briefcase size={55} />
            <h2>Job Tracker</h2>
            <p>Track all your applications, interviews and offers in one place with full CRUD.</p>
            <Link to="/jobs"><button>Track Jobs</button></Link>
          </div>

          <div className="feature-card">
            <Brain size={55} />
            <h2>AI Career Guidance</h2>
            <p>Get a personalised AI-generated roadmap for your target role.</p>
            <Link to="/guidance"><button>Get Guidance</button></Link>
          </div>
        </div>

        {/* Recent Applications */}
        {recentJobs.length > 0 && (
          <div style={{ marginTop: "40px", padding: "30px", borderRadius: "24px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
            <h3 style={{ marginBottom: "20px", fontSize: "20px", display: "flex", alignItems: "center", gap: "10px" }}>
              <Clock size={20} color="#00d4ff" /> Recent Applications
            </h3>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {recentJobs.map((job) => (
                <div key={job._id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 20px", borderRadius: "14px", background: "rgba(255,255,255,0.04)" }}>
                  <div>
                    <p style={{ fontWeight: 600 }}>{job.jobTitle}</p>
                    <p style={{ fontSize: "13px", color: "#9ca3af" }}>{job.companyName} · {job.location || "Remote"}</p>
                  </div>
                  <span style={{ padding: "6px 14px", borderRadius: "99px", fontSize: "12px", fontWeight: 600, background: STATUS_COLORS[job.status] + "22", color: STATUS_COLORS[job.status] }}>
                    {job.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Dashboard
