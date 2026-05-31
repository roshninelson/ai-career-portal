import { useState, useEffect, useCallback } from "react"
import { Plus, Search, Edit2, Trash2, ExternalLink, Loader2, X, Filter, Briefcase } from "lucide-react"
import Sidebar from "../components/Sidebar"
import api from "../services/api"
import { useToast } from "../context/ToastContext"

const STATUSES = ["Wishlist", "Applied", "Assessment", "Interview", "Offer", "Rejected"]

const STATUS_STYLES = {
  Wishlist:   { bg: "rgba(107,114,128,0.2)", color: "#9ca3af" },
  Applied:    { bg: "rgba(59,130,246,0.2)",  color: "#60a5fa" },
  Assessment: { bg: "rgba(249,115,22,0.2)",  color: "#fb923c" },
  Interview:  { bg: "rgba(139,92,246,0.2)",  color: "#a78bfa" },
  Offer:      { bg: "rgba(34,197,94,0.2)",   color: "#4ade80" },
  Rejected:   { bg: "rgba(239,68,68,0.2)",   color: "#f87171" },
}

const EMPTY_FORM = { companyName: "", jobTitle: "", location: "", jobLink: "", status: "Wishlist", dateApplied: "", notes: "" }

function Modal({ title, children, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, backdropFilter: "blur(4px)" }}>
      <div style={{ width: "560px", maxWidth: "95vw", padding: "40px", borderRadius: "28px", background: "#0f172a", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 0 60px rgba(139,92,246,0.3)", maxHeight: "90vh", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "28px" }}>
          <h2 style={{ fontSize: "24px", fontWeight: 700 }}>{title}</h2>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#6b7280", cursor: "pointer" }}><X size={22} /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

function InputGroup({ label, children }) {
  return (
    <div style={{ marginBottom: "18px" }}>
      <label style={{ display: "block", marginBottom: "8px", color: "#9ca3af", fontSize: "13px", fontWeight: 500 }}>{label}</label>
      {children}
    </div>
  )
}

const inputStyle = { width: "100%", padding: "14px 16px", borderRadius: "12px", background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.15)", color: "white", fontSize: "15px", outline: "none", colorScheme: "dark" }


function Jobs() {
  const toast = useToast()
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("")
  const [showModal, setShowModal] = useState(false)
  const [editingJob, setEditingJob] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [submitting, setSubmitting] = useState(false)
  const [deleteId, setDeleteId] = useState(null)

  const fetchJobs = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api.get("/jobs", { params: { search, status: statusFilter, sort: "-createdAt" } })
      setJobs(res.data.jobs)
    } catch {
      toast("Failed to load jobs", "error")
    } finally {
      setLoading(false)
    }
  }, [search, statusFilter])

  useEffect(() => { fetchJobs() }, [fetchJobs])

  const openCreate = () => { setEditingJob(null); setForm(EMPTY_FORM); setShowModal(true) }
  const openEdit = (job) => {
    setEditingJob(job)
    setForm({
      companyName: job.companyName,
      jobTitle: job.jobTitle,
      location: job.location || "",
      jobLink: job.jobLink || "",
      status: job.status,
      dateApplied: job.dateApplied ? job.dateApplied.substring(0, 10) : "",
      notes: job.notes || "",
    })
    setShowModal(true)
  }

  const handleSubmit = async () => {
    if (!form.companyName || !form.jobTitle) { toast("Company name and job title are required", "warning"); return }
    setSubmitting(true)
    try {
      if (editingJob) {
        const res = await api.put(`/jobs/${editingJob._id}`, form)
        setJobs((prev) => prev.map((j) => (j._id === editingJob._id ? res.data.job : j)))
        toast("Job updated! ✅", "success")
      } else {
        const res = await api.post("/jobs", form)
        setJobs((prev) => [res.data.job, ...prev])
        toast("Job added! 🎉", "success")
      }
      setShowModal(false)
    } catch (err) {
      toast(err.response?.data?.message || "Failed to save job", "error")
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await api.delete(`/jobs/${id}`)
      setJobs((prev) => prev.filter((j) => j._id !== id))
      toast("Job deleted", "info")
      setDeleteId(null)
    } catch {
      toast("Failed to delete job", "error")
    }
  }

  const f = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }))

  return (
    <div className="dashboard">
      <Sidebar />

      <div className="dashboard-main">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "10px" }}>
          <h1 style={{ fontSize: "60px" }}>Job Tracker 💼</h1>
          <button onClick={openCreate} style={{ display: "flex", alignItems: "center", gap: "10px", padding: "14px 26px", borderRadius: "16px", border: "none", background: "linear-gradient(135deg,#8b5cf6,#ff00aa)", color: "white", fontWeight: 700, fontSize: "16px", cursor: "pointer" }}>
            <Plus size={20} /> Add Job
          </button>
        </div>

        {/* Search + filter */}
        <div style={{ display: "flex", gap: "16px", marginBottom: "28px", flexWrap: "wrap" }}>
          <div style={{ flex: 1, position: "relative", minWidth: "200px" }}>
            <Search size={18} style={{ position: "absolute", left: "16px", top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
            <input
              placeholder="Search company, title, location..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ ...inputStyle, paddingLeft: "44px", width: "100%" }}
            />
          </div>
          <div style={{ position: "relative" }}>
            <Filter size={16} style={{ position: "absolute", left: "14px", top: "50%", transform: "translateY(-50%)", color: "#6b7280" }} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              style={{ ...inputStyle, paddingLeft: "40px", width: "180px" }}
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>

        {/* Status pill counts */}
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "28px" }}>
          {STATUSES.map((s) => {
            const count = jobs.filter((j) => j.status === s).length
            return (
              <button
                key={s}
                onClick={() => setStatusFilter(statusFilter === s ? "" : s)}
                style={{ padding: "6px 16px", borderRadius: "99px", border: "none", cursor: "pointer", fontSize: "13px", fontWeight: 600, background: statusFilter === s ? STATUS_STYLES[s].bg : "rgba(255,255,255,0.05)", color: STATUS_STYLES[s].color, transition: ".2s" }}
              >
                {s} {count > 0 && `(${count})`}
              </button>
            )
          })}
        </div>

        {/* Job list */}
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px", color: "#6b7280" }}>
            <Loader2 size={36} className="spin" style={{ margin: "0 auto 16px" }} />
            <p>Loading jobs...</p>
          </div>
        ) : jobs.length === 0 ? (
          <div style={{ textAlign: "center", padding: "80px 40px", color: "#6b7280" }}>
            <Briefcase size={60} style={{ margin: "0 auto 20px", opacity: 0.3 }} />
            <p style={{ fontSize: "18px", marginBottom: "8px" }}>No jobs found</p>
            <p style={{ fontSize: "14px" }}>Click "Add Job" to track your first application.</p>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {jobs.map((job) => (
              <div
                key={job._id}
                style={{ padding: "22px 28px", borderRadius: "20px", background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.07)", display: "flex", alignItems: "center", gap: "20px", transition: ".2s" }}
                onMouseEnter={(e) => e.currentTarget.style.borderColor = "rgba(139,92,246,0.3)"}
                onMouseLeave={(e) => e.currentTarget.style.borderColor = "rgba(255,255,255,0.07)"}
              >
                {/* Company initials */}
                <div style={{ width: "48px", height: "48px", borderRadius: "14px", background: "linear-gradient(135deg,#8b5cf6,#ff00aa)", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: "18px", flexShrink: 0 }}>
                  {job.companyName.charAt(0).toUpperCase()}
                </div>

                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 700, fontSize: "16px", marginBottom: "4px" }}>{job.jobTitle}</p>
                  <p style={{ color: "#9ca3af", fontSize: "14px" }}>
                    {job.companyName}
                    {job.location && ` · ${job.location}`}
                    {job.dateApplied && ` · ${new Date(job.dateApplied).toLocaleDateString()}`}
                  </p>
                  {job.notes && <p style={{ color: "#6b7280", fontSize: "13px", marginTop: "4px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{job.notes}</p>}
                </div>

                <span style={{ padding: "6px 16px", borderRadius: "99px", fontSize: "13px", fontWeight: 600, background: STATUS_STYLES[job.status].bg, color: STATUS_STYLES[job.status].color, whiteSpace: "nowrap" }}>
                  {job.status}
                </span>

                <div style={{ display: "flex", gap: "8px" }}>
                  {job.jobLink && (
                    <a href={job.jobLink} target="_blank" rel="noreferrer" style={{ padding: "8px", borderRadius: "10px", background: "rgba(255,255,255,0.06)", color: "#9ca3af", display: "flex", alignItems: "center" }}>
                      <ExternalLink size={16} />
                    </a>
                  )}
                  <button onClick={() => openEdit(job)} style={{ padding: "8px", borderRadius: "10px", background: "rgba(139,92,246,0.15)", color: "#a78bfa", border: "none", cursor: "pointer" }}><Edit2 size={16} /></button>
                  <button onClick={() => setDeleteId(job._id)} style={{ padding: "8px", borderRadius: "10px", background: "rgba(239,68,68,0.15)", color: "#f87171", border: "none", cursor: "pointer" }}><Trash2 size={16} /></button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <Modal title={editingJob ? "Edit Job" : "Add Job"} onClose={() => setShowModal(false)}>
          <InputGroup label="Company Name *">
            <input style={inputStyle} placeholder="e.g. Google" value={form.companyName} onChange={f("companyName")} />
          </InputGroup>
          <InputGroup label="Job Title *">
            <input style={inputStyle} placeholder="e.g. Software Engineer" value={form.jobTitle} onChange={f("jobTitle")} />
          </InputGroup>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
            <InputGroup label="Location">
              <input style={inputStyle} placeholder="e.g. Bangalore" value={form.location} onChange={f("location")} />
            </InputGroup>
            <InputGroup label="Date Applied">
              <input type="date" style={inputStyle} value={form.dateApplied} onChange={f("dateApplied")} />
            </InputGroup>
          </div>
          <InputGroup label="Job Link">
            <input style={inputStyle} placeholder="https://..." value={form.jobLink} onChange={f("jobLink")} />
          </InputGroup>
          <InputGroup label="Status">
            <select style={inputStyle} value={form.status} onChange={f("status")}>
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </InputGroup>
          <InputGroup label="Notes">
            <textarea style={{ ...inputStyle, minHeight: "80px", resize: "vertical" }} placeholder="Any notes..." value={form.notes} onChange={f("notes")} />
          </InputGroup>

          <div style={{ display: "flex", gap: "12px", marginTop: "8px" }}>
            <button
              onClick={handleSubmit}
              disabled={submitting}
              style={{ flex: 1, padding: "14px", borderRadius: "14px", border: "none", background: "linear-gradient(135deg,#8b5cf6,#ff00aa)", color: "white", fontWeight: 700, fontSize: "16px", cursor: submitting ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "10px" }}
            >
              {submitting ? <Loader2 size={18} className="spin" /> : null}
              {editingJob ? "Save Changes" : "Add Job"}
            </button>
            <button onClick={() => setShowModal(false)} style={{ padding: "14px 24px", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "white", cursor: "pointer", fontSize: "15px" }}>
              Cancel
            </button>
          </div>
        </Modal>
      )}

      {/* Delete confirm */}
      {deleteId && (
        <Modal title="Delete Job?" onClose={() => setDeleteId(null)}>
          <p style={{ color: "#9ca3af", marginBottom: "24px", lineHeight: 1.7 }}>
            This action cannot be undone. The job application will be permanently removed.
          </p>
          <div style={{ display: "flex", gap: "12px" }}>
            <button onClick={() => handleDelete(deleteId)} style={{ flex: 1, padding: "14px", borderRadius: "14px", border: "none", background: "rgba(239,68,68,0.2)", color: "#f87171", fontWeight: 700, cursor: "pointer", fontSize: "15px" }}>
              Yes, Delete
            </button>
            <button onClick={() => setDeleteId(null)} style={{ flex: 1, padding: "14px", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.15)", background: "transparent", color: "white", cursor: "pointer", fontSize: "15px" }}>
              Cancel
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}

export default Jobs
