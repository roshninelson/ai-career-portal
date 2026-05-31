import { createContext, useContext, useState, useCallback } from "react"
import { CheckCircle, XCircle, AlertCircle, Info, X } from "lucide-react"

const ToastContext = createContext(null)

const ICONS = {
  success: <CheckCircle size={18} />,
  error: <XCircle size={18} />,
  warning: <AlertCircle size={18} />,
  info: <Info size={18} />,
}

const COLORS = {
  success: "#22c55e",
  error: "#ef4444",
  warning: "#f97316",
  info: "#3b82f6",
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const toast = useCallback((message, type = "info", duration = 3500) => {
    const id = Date.now() + Math.random()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration)
  }, [])

  const remove = (id) => setToasts((prev) => prev.filter((t) => t.id !== id))

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}
      <div
        style={{
          position: "fixed",
          bottom: "24px",
          right: "24px",
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          zIndex: 9999,
        }}
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            style={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              padding: "14px 20px",
              borderRadius: "14px",
              background: "rgba(17,24,39,0.97)",
              border: `1px solid ${COLORS[t.type]}44`,
              boxShadow: `0 0 20px ${COLORS[t.type]}33`,
              color: "white",
              fontSize: "15px",
              minWidth: "280px",
              maxWidth: "400px",
              animation: "slideIn 0.3s ease",
            }}
          >
            <span style={{ color: COLORS[t.type] }}>{ICONS[t.type]}</span>
            <span style={{ flex: 1 }}>{t.message}</span>
            <button
              onClick={() => remove(t.id)}
              style={{ background: "none", border: "none", color: "#9ca3af", cursor: "pointer", padding: "0" }}
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
      <style>{`@keyframes slideIn { from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: translateX(0); } }`}</style>
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error("useToast must be used inside ToastProvider")
  return ctx.toast
}
