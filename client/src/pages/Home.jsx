import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { FileText, Briefcase, Brain, Zap, Target, TrendingUp } from "lucide-react"

const FEATURES = [
  {
    icon: <FileText size={48} color="#00d4ff" />,
    title: "Smart Resume Analyzer",
    desc: "Get ATS score, JD match analysis, field detection, and recruiter feedback — all from a single PDF upload.",
    color: "#00d4ff",
  },
  {
    icon: <Briefcase size={48} color="#8b5cf6" />,
    title: "Job Application Tracker",
    desc: "Track every application from Wishlist to Offer. Full CRUD with search, filters, and live dashboard stats.",
    color: "#8b5cf6",
  },
  {
    icon: <Brain size={48} color="#ff00aa" />,
    title: "AI Career Guidance",
    desc: "Personalised roadmap, skill gaps, project ideas, certifications, and interview prep — powered by Claude AI.",
    color: "#ff00aa",
  },
  {
    icon: <Target size={48} color="#f97316" />,
    title: "Role Readiness Score",
    desc: "See exactly how ready you are for your target role, what you're missing, and what to learn next.",
    color: "#f97316",
  },
  {
    icon: <TrendingUp size={48} color="#22c55e" />,
    title: "Resume Score Trend",
    desc: "Track how your resume improves over time with a visual history of all your analyses.",
    color: "#22c55e",
  },
  {
    icon: <Zap size={48} color="#a78bfa" />,
    title: "ATS Keyword Matching",
    desc: "Upload or paste a job description and see which keywords your resume has and what's missing.",
    color: "#a78bfa",
  },
]

function Home() {
  const { user } = useAuth()

  return (
    <>
      {/* HERO */}
      <div className="home">
        <h1>Supercharge Your Career 🚀</h1>
        <p>
          AI-powered resume analysis, job tracking, JD matching, role readiness scoring, and
          personalised career roadmaps — everything you need to land your dream job.
        </p>
        <div className="home-buttons">
          {user ? (
            <Link to="/dashboard">
              <button className="primary-btn">Go to Dashboard →</button>
            </Link>
          ) : (
            <>
              <Link to="/register">
                <button className="primary-btn">Get Started Free 🚀</button>
              </Link>
              <Link to="/login">
                <button className="secondary-btn">Sign In</button>
              </Link>
            </>
          )}
        </div>
      </div>

      {/* FEATURES */}
      <div style={{ padding: "0 80px 80px" }}>
        <h2 style={{ textAlign: "center", fontSize: "48px", fontWeight: 800, marginBottom: "16px", background: "linear-gradient(90deg,#00d4ff,#8b5cf6,#ff00aa)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
          Everything You Need
        </h2>
        <p style={{ textAlign: "center", color: "#9ca3af", fontSize: "18px", marginBottom: "48px" }}>
          One platform. Full career toolkit.
        </p>

        <div className="feature-grid">
          {FEATURES.map((f) => (
            <div key={f.title} className="feature-card" style={{ borderTop: `3px solid ${f.color}33` }}>
              {f.icon}
              <h2 style={{ fontSize: "22px" }}>{f.title}</h2>
              <p>{f.desc}</p>
              {!user && (
                <Link to="/register">
                  <button>Get Started</button>
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  )
}

export default Home
