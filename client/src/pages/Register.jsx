import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import { useToast } from "../context/ToastContext"
import { Loader2, UserPlus } from "lucide-react"

function Register() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const { register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!name || !email || !password) {
      toast("Please fill in all fields", "warning")
      return
    }

    if (password.length < 6) {
      toast("Password must be at least 6 characters", "warning")
      return
    }

    setLoading(true)
    try {
      await register(name, email, password)
      toast("Account created! Welcome 🚀", "success")
      navigate("/dashboard")
    } catch (err) {
      toast(err.response?.data?.message || "Registration failed. Please try again.", "error")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1>Create Account 🚀</h1>

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            disabled={loading}
          />

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />

          <input
            type="password"
            placeholder="Password (min 6 characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />

          <button type="submit" disabled={loading} style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}>
            {loading ? <Loader2 size={20} className="spin" /> : <UserPlus size={20} />}
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p style={{ textAlign: "center", marginTop: "24px", color: "#9ca3af" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "#8b5cf6", fontWeight: 600 }}>Login</Link>
        </p>
      </div>
    </div>
  )
}

export default Register
