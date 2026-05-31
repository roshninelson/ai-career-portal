import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useToast } from "../context/ToastContext"
import { Loader2, LogIn } from "lucide-react"

function Login() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!email || !password) {
      toast("Please fill in all fields", "warning")
      return
    }

    setLoading(true)
    try {
      await login(email, password)
      toast("Welcome back! 🎉", "success")
      navigate("/dashboard")
    } catch (err) {
      toast(err.response?.data?.message || "Login failed. Please try again.", "error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Welcome Back ✨</h1>

        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />

          <button type="submit" disabled={loading} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
            {loading ? <Loader2 size={20} className="spin" /> : <LogIn size={20} />}
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "24px", color: "#9ca3af" }}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "#8b5cf6", fontWeight: 600 }}>Register</Link>
        </p>
      </div>
    </div>
  )
}

export default Login
