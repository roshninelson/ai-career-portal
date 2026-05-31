function CircularScore({ score, size = 120, label = "Score", color = "#8b5cf6" }) {
  const r = (size / 2) - 10
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ

  const getColor = (s) => {
    if (s >= 80) return "#22c55e"
    if (s >= 60) return "#f97316"
    return "#ef4444"
  }

  const strokeColor = color === "auto" ? getColor(score) : color

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "8px" }}>
      <svg width={size} height={size}>
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="8"
        />
        <circle
          cx={size / 2} cy={size / 2} r={r}
          fill="none"
          stroke={strokeColor}
          strokeWidth="8"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          style={{ transition: "stroke-dashoffset 1s ease" }}
        />
        <text
          x="50%" y="50%"
          textAnchor="middle" dominantBaseline="middle"
          fill="white" fontSize={size * 0.2} fontWeight="700"
        >
          {score}%
        </text>
      </svg>
      <span style={{ color: "#9ca3af", fontSize: "13px", fontWeight: 500 }}>{label}</span>
    </div>
  )
}

export default CircularScore
