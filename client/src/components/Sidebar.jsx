import { Link, useLocation, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useToast } from "../context/ToastContext"
import {
  LayoutDashboard,
  FileText,
  Briefcase,
  Brain,
  User,
  LogOut,
  ChevronRight,
} from "lucide-react"

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/resume", label: "Resume Analyzer", icon: FileText },
  { to: "/jobs", label: "Job Tracker", icon: Briefcase },
  { to: "/guidance", label: "Career Guidance", icon: Brain },
  { to: "/profile", label: "Profile", icon: User },
]

function Sidebar() {
  const { pathname } = useLocation()
  const { logout, user } = useAuth()
  const navigate = useNavigate()
  const toast = useToast()

  const handleLogout = () => {
    logout()
    toast("Logged out successfully", "success")
    navigate("/")
  }

  return (
    <div className="sidebar">
      <h2>AI Portal</h2>

      {user && (
        <div style={{ marginBottom: "32px", padding: "16px", borderRadius: "16px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" }}>
          <p style={{ fontWeight: 600, fontSize: "15px", marginBottom: "4px" }}>{user.name}</p>
          <p style={{ fontSize: "12px", color: "#9ca3af", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.email}</p>
        </div>
      )}

      <ul>
        {NAV.map(({ to, label, icon: Icon }) => {
          const active = pathname === to
          return (
            <li
              key={to}
              style={{
                background: active ? "linear-gradient(135deg,#8b5cf6,#ff00aa)" : "transparent",
                display: "flex",
                alignItems: "center",
                gap: "12px",
              }}
            >
              <Icon size={20} />
              <Link to={to} style={{ color: "white", textDecoration: "none", flex: 1 }}>
                {label}
              </Link>
              {active && <ChevronRight size={16} />}
            </li>
          )
        })}
      </ul>

      <button
        onClick={handleLogout}
        style={{
          marginTop: "auto",
          display: "flex",
          alignItems: "center",
          gap: "10px",
          padding: "16px 20px",
          background: "rgba(239,68,68,0.15)",
          border: "1px solid rgba(239,68,68,0.3)",
          borderRadius: "16px",
          color: "#f87171",
          cursor: "pointer",
          fontSize: "15px",
          width: "100%",
          marginTop: "40px",
          transition: ".3s",
        }}
        onMouseEnter={(e) => e.currentTarget.style.background = "rgba(239,68,68,0.3)"}
        onMouseLeave={(e) => e.currentTarget.style.background = "rgba(239,68,68,0.15)"}
      >
        <LogOut size={18} />
        Logout
      </button>
    </div>
  )
}

export default Sidebar
