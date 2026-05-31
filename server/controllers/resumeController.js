const fs = require("fs")
const pdfParse = require("pdf-parse")
const ResumeHistory = require("../models/ResumeHistory")
const User = require("../models/User")

// ═══════════════════════════════════════════════════════════════════════════════
// FIELD KEYWORD BANKS
// ═══════════════════════════════════════════════════════════════════════════════

const FIELD_KEYWORDS = {
  technology: ["python", "java", "react", "machine learning", "developer", "github", "javascript", "coding", "software", "typescript", "node", "sql", "docker", "aws", "git", "api", "backend", "frontend", "fullstack", "css", "html"],
  business: ["leadership", "management", "finance", "business", "team", "communication", "presentation", "strategy", "operations", "revenue", "budget", "kpi", "stakeholder", "project management", "agile"],
  medical: ["patient", "clinical", "hospital", "healthcare", "medical", "diagnosis", "nursing", "physician", "treatment", "pharmacology", "surgery", "ehr", "hipaa", "bls", "cpr"],
  design: ["figma", "photoshop", "ui", "ux", "portfolio", "creative", "illustrator", "wireframe", "prototype", "typography", "branding", "adobe", "sketch", "canva", "design system"],
  marketing: ["seo", "branding", "campaign", "marketing", "analytics", "social media", "content", "email marketing", "ppc", "google ads", "crm", "conversion", "growth hacking", "ab testing"],
}

// ═══════════════════════════════════════════════════════════════════════════════
// ROLE REQUIREMENT BANKS
// ═══════════════════════════════════════════════════════════════════════════════

const ROLE_REQUIREMENTS = {
  "Frontend Developer": {
    required: ["javascript", "react", "html", "css", "typescript", "git", "responsive design", "rest api"],
    nice: ["next.js", "vue", "webpack", "tailwind", "testing", "figma"],
    projects: ["Portfolio website", "React SPA with API integration", "Responsive landing page"],
    certifications: ["Meta Frontend Developer", "Google UX Design", "freeCodeCamp Responsive Web Design"],
    techToLearn: ["TypeScript", "Next.js", "Testing Library", "Storybook"],
  },
  "Backend Developer": {
    required: ["node.js", "python", "sql", "rest api", "git", "authentication", "databases", "express"],
    nice: ["docker", "aws", "mongodb", "redis", "graphql", "microservices"],
    projects: ["REST API with auth", "CRUD app with MongoDB", "CLI tool"],
    certifications: ["AWS Cloud Practitioner", "MongoDB Developer", "Google Cloud Associate"],
    techToLearn: ["Docker", "Kubernetes", "Redis", "Message queues"],
  },
  "Full Stack Developer": {
    required: ["javascript", "react", "node.js", "mongodb", "sql", "git", "rest api", "html", "css"],
    nice: ["typescript", "docker", "aws", "next.js", "graphql", "ci/cd"],
    projects: ["Full-stack MERN app", "Auth system with JWT", "Real-time chat app"],
    certifications: ["AWS Developer Associate", "MongoDB Developer", "Meta Full Stack"],
    techToLearn: ["TypeScript", "Docker", "Redis", "CI/CD pipelines"],
  },
  "Data Analyst": {
    required: ["python", "sql", "excel", "data visualization", "statistics", "pandas", "tableau"],
    nice: ["power bi", "r", "machine learning", "spark", "numpy", "matplotlib"],
    projects: ["Sales dashboard in Tableau", "Exploratory Data Analysis with Python", "SQL reporting pipeline"],
    certifications: ["Google Data Analytics", "IBM Data Analyst", "Tableau Desktop Specialist"],
    techToLearn: ["Advanced SQL", "Tableau", "Power BI", "Statistical modeling"],
  },
  "Data Scientist": {
    required: ["python", "machine learning", "statistics", "pandas", "numpy", "scikit-learn", "sql", "deep learning"],
    nice: ["tensorflow", "pytorch", "spark", "aws", "mlops", "nlp", "computer vision"],
    projects: ["ML classification model", "NLP text analysis", "End-to-end ML pipeline"],
    certifications: ["TensorFlow Developer", "AWS ML Specialty", "DeepLearning.AI Specialization"],
    techToLearn: ["PyTorch", "MLflow", "Feature engineering", "Model deployment"],
  },
  "Machine Learning Engineer": {
    required: ["python", "machine learning", "tensorflow", "pytorch", "mlops", "docker", "sql", "git"],
    nice: ["kubernetes", "aws sagemaker", "spark", "feature stores", "model monitoring", "a/b testing"],
    projects: ["Model serving API", "ML pipeline with MLflow", "Real-time inference system"],
    certifications: ["AWS ML Specialty", "TensorFlow Developer", "MLOps Zoomcamp"],
    techToLearn: ["Kubernetes", "Feature stores", "Model monitoring", "Distributed training"],
  },
  "DevOps Engineer": {
    required: ["docker", "kubernetes", "ci/cd", "aws", "linux", "git", "bash", "terraform"],
    nice: ["ansible", "prometheus", "grafana", "jenkins", "helm", "azure", "gcp"],
    projects: ["CI/CD pipeline setup", "Kubernetes cluster deployment", "Infrastructure as Code with Terraform"],
    certifications: ["AWS DevOps Engineer", "CKA (Kubernetes)", "HashiCorp Terraform Associate"],
    techToLearn: ["Kubernetes operators", "Service mesh", "GitOps", "Cost optimisation"],
  },
  "UI/UX Designer": {
    required: ["figma", "ui design", "ux research", "wireframing", "prototyping", "user testing", "typography"],
    nice: ["adobe xd", "sketch", "motion design", "design systems", "accessibility", "framer"],
    projects: ["Mobile app redesign", "Design system library", "User research case study"],
    certifications: ["Google UX Design", "Interaction Design Foundation", "Adobe Certified"],
    techToLearn: ["Advanced Figma", "Motion design", "Accessibility", "Design tokens"],
  },
  "Product Manager": {
    required: ["product roadmap", "user stories", "agile", "jira", "stakeholder management", "data analysis", "communication"],
    nice: ["sql", "a/b testing", "customer interviews", "okr", "go-to-market", "product metrics"],
    projects: ["Product PRD document", "Feature launch case study", "Competitive analysis"],
    certifications: ["AIPMM CPM", "Pragmatic Marketing", "Google Project Management"],
    techToLearn: ["SQL for PMs", "Mixpanel/Amplitude", "Customer discovery", "OKR frameworks"],
  },
  "Marketing Specialist": {
    required: ["seo", "content marketing", "social media", "google analytics", "email marketing", "campaign management"],
    nice: ["ppc", "hubspot", "salesforce", "video production", "copywriting", "crm"],
    projects: ["SEO content strategy", "Email campaign with A/B testing", "Social media calendar"],
    certifications: ["Google Analytics", "HubSpot Marketing", "Facebook Blueprint"],
    techToLearn: ["Marketing automation", "Advanced SEO", "Video marketing", "Conversion optimisation"],
  },
}

// ═══════════════════════════════════════════════════════════════════════════════
// HELPERS
// ═══════════════════════════════════════════════════════════════════════════════

const extractTextFromPDF = async (filePath) => {
  const buffer = fs.readFileSync(filePath)
  const data = await pdfParse(buffer)
  return data.text.toLowerCase()
}

const detectField = (text) => {
  let highestMatch = 0
  let detected = "general"
  for (const [field, keywords] of Object.entries(FIELD_KEYWORDS)) {
    const matches = keywords.filter((kw) => text.includes(kw)).length
    if (matches > highestMatch) {
      highestMatch = matches
      detected = field
    }
  }
  return detected
}

const analyseByField = (text, field) => {
  let score = 0
  const strengths = []
  const suggestions = []

  const generalChecks = [
    { kw: "achievement", label: "Achievements section present", sug: "Add a quantified achievements section", points: 10 },
    { kw: "certification", label: "Certifications listed", sug: "Add relevant certifications", points: 10 },
    { kw: "linkedin", label: "LinkedIn profile included", sug: "Add your LinkedIn profile URL", points: 5 },
    { kw: "github", label: "GitHub profile included", sug: "Add your GitHub profile URL", points: 5 },
  ]

  generalChecks.forEach(({ kw, label, sug, points }) => {
    if (text.includes(kw)) { score += points; strengths.push(label) }
    else suggestions.push(sug)
  })

  if (text.length > 1500) { score += 10; strengths.push("Resume has sufficient content length") }
  else suggestions.push("Your resume content is too short — expand with more detail")

  const fieldChecks = {
    technology: [
      { kw: "python", label: "Python skills detected", sug: "Add Python to your skills section" },
      { kw: "javascript", label: "JavaScript skills detected", sug: "Add JavaScript/TypeScript experience" },
      { kw: "project", label: "Projects section present", sug: "Add a dedicated projects section" },
      { kw: "internship", label: "Internship experience included", sug: "Add internship or work experience" },
      { kw: "machine learning", label: "Machine Learning experience", sug: "Mention ML tools or frameworks" },
      { kw: "docker", label: "Docker skills detected", sug: "Learn Docker for containerisation" },
    ],
    business: [
      { kw: "leadership", label: "Leadership skills highlighted", sug: "Mention leadership roles or responsibilities" },
      { kw: "management", label: "Management experience present", sug: "Add management experience" },
      { kw: "communication", label: "Communication skills included", sug: "Highlight communication skills" },
      { kw: "team", label: "Teamwork experience included", sug: "Add examples of cross-functional teamwork" },
      { kw: "presentation", label: "Presentation skills included", sug: "Add presentation/public speaking experience" },
      { kw: "strategy", label: "Strategic planning mentioned", sug: "Include strategic planning achievements" },
    ],
    medical: [
      { kw: "patient", label: "Patient care experience present", sug: "Include patient care examples" },
      { kw: "clinical", label: "Clinical experience highlighted", sug: "Add clinical rotation or experience" },
      { kw: "hospital", label: "Hospital experience mentioned", sug: "Add hospital or clinic exposure" },
      { kw: "healthcare", label: "Healthcare background present", sug: "Add healthcare context to your roles" },
      { kw: "diagnosis", label: "Diagnostic experience included", sug: "Mention diagnostic skills if applicable" },
    ],
    design: [
      { kw: "figma", label: "Figma skills included", sug: "Add Figma (industry standard tool)" },
      { kw: "portfolio", label: "Portfolio link present", sug: "Add a portfolio link — critical for designers" },
      { kw: "ui", label: "UI skills highlighted", sug: "Add UI design experience" },
      { kw: "ux", label: "UX skills highlighted", sug: "Add UX research or process examples" },
      { kw: "wireframe", label: "Wireframing mentioned", sug: "Show wireframing/prototyping skills" },
    ],
    marketing: [
      { kw: "seo", label: "SEO skills present", sug: "Add SEO experience or certifications" },
      { kw: "campaign", label: "Campaign experience included", sug: "Describe marketing campaigns you ran" },
      { kw: "analytics", label: "Analytics skills present", sug: "Add Google Analytics or similar tools" },
      { kw: "branding", label: "Branding experience included", sug: "Mention brand strategy or identity work" },
    ],
  }

  const checks = fieldChecks[field] || []
  checks.forEach(({ kw, label, sug }) => {
    if (text.includes(kw)) { score += 10; strengths.push(label) }
    else suggestions.push(sug)
  })

  return { score: Math.min(score, 100), strengths, suggestions }
}

const getFinalFeedback = (score) => {
  if (score >= 80) return "Excellent resume. Your profile looks professional and recruiter-ready. Focus on quantifying achievements to push further."
  if (score >= 60) return "Good resume with a solid foundation. Strengthen it with more certifications, quantified achievements, and field-specific keywords."
  if (score >= 40) return "Your resume is decent but needs improvement. Add a projects section, certifications, and ATS-friendly keywords for your target field."
  return "Your resume needs significant improvement. Focus on adding relevant skills, experience, projects, and certifications aligned with your target role."
}

const analyseJDMatch = (resumeText, jdText) => {
  const stopWords = new Set(["the","a","an","and","or","for","in","on","at","to","of","with","that","this","is","are","be","will","can","we","you","our","their","by","from","as","which","who","have","has","been","was","were","not","but","if","it","its","he","she","they","them","all","also","any","each","such","use","used","using","should","must","would","could","may"])
  const jdWords = jdText.toLowerCase().replace(/[^a-z0-9\s]/g, " ").split(/\s+/).filter((w) => w.length > 2 && !stopWords.has(w))
  const freq = {}
  jdWords.forEach((w) => { freq[w] = (freq[w] || 0) + 1 })
  const jdKeywords = Object.entries(freq).sort((a, b) => b[1] - a[1]).slice(0, 30).map(([word]) => word)
  const matched = jdKeywords.filter((kw) => resumeText.includes(kw))
  const missing = jdKeywords.filter((kw) => !resumeText.includes(kw))
  const atsScore = Math.round((matched.length / Math.max(jdKeywords.length, 1)) * 100)
  return { atsScore, matchedKeywords: matched, missingKeywords: missing.slice(0, 15), totalJDKeywords: jdKeywords.length }
}

const analyseRoleReadiness = (resumeText, role) => {
  const req = ROLE_REQUIREMENTS[role]
  if (!req) return null
  const matched = req.required.filter((kw) => resumeText.includes(kw.toLowerCase()))
  const missing = req.required.filter((kw) => !resumeText.includes(kw.toLowerCase()))
  const niceMatched = req.nice.filter((kw) => resumeText.includes(kw.toLowerCase()))
  const baseScore = Math.round((matched.length / req.required.length) * 75)
  const bonusScore = Math.round((niceMatched.length / req.nice.length) * 25)
  const roleScore = Math.min(baseScore + bonusScore, 100)
  return {
    roleScore,
    matchedRequired: matched,
    missingRequired: missing,
    matchedNice: niceMatched,
    suggestedProjects: req.projects,
    suggestedCerts: req.certifications,
    techToLearn: req.techToLearn,
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// CONTROLLERS
// ═══════════════════════════════════════════════════════════════════════════════

const analyseResume = async (req, res) => {
  try {
    // Support both upload.fields() → req.files.resume[0]
    // and upload.single()        → req.file
    const resumeFile = req.files?.resume?.[0] || req.file

    if (!resumeFile) {
      return res.status(400).json({ message: "Resume PDF is required" })
    }

    const { field = "technology", targetRole = "", jdText = "" } = req.body

    // 1. Extract resume text
    const resumeText = await extractTextFromPDF(resumeFile.path)

    // 2. Detect field
    const detectedField = detectField(resumeText)

    // 3. Warn on mismatch
    const warning =
      field !== detectedField && field !== "general"
        ? `Your resume appears more aligned with ${detectedField.toUpperCase()} rather than ${field.toUpperCase()}.`
        : ""

    // 4. Field keyword score
    const { score, strengths, suggestions } = analyseByField(resumeText, field)

    // 5. Final feedback
    const feedback = getFinalFeedback(score)

    // 6. JD match from pasted text
    let jdAnalysis = null
    if (jdText && jdText.trim().length > 50) {
      jdAnalysis = analyseJDMatch(resumeText, jdText)
    }

    // 7. JD match from uploaded file
    let jdFileAnalysis = null
    const jdFile = req.files?.jd?.[0]
    if (jdFile) {
      const jdFileText = await extractTextFromPDF(jdFile.path)
      jdFileAnalysis = analyseJDMatch(resumeText, jdFileText)
    }

    // 8. Role readiness
    let roleAnalysis = null
    if (targetRole && ROLE_REQUIREMENTS[targetRole]) {
      roleAnalysis = analyseRoleReadiness(resumeText, targetRole)
    }

    const activeJDAnalysis = jdAnalysis || jdFileAnalysis

    // 9. Save to history if logged in
    let savedEntry = null
    if (req.user) {
      savedEntry = await ResumeHistory.create({
        user: req.user._id,
        filename: resumeFile.filename,
        originalName: resumeFile.originalname,
        selectedField: field,
        detectedField,
        score,
        strengths,
        suggestions,
        feedback,
        warning,
        jdMatchScore: activeJDAnalysis?.atsScore ?? null,
        matchedKeywords: activeJDAnalysis?.matchedKeywords ?? [],
        missingKeywords: activeJDAnalysis?.missingKeywords ?? [],
        targetRole: targetRole || null,
        roleScore: roleAnalysis?.roleScore ?? null,
      })

      await User.findByIdAndUpdate(req.user._id, {
        $inc: { totalResumes: 1, totalAnalyses: 1 },
      })
    }

    res.json({
      message: "Resume analysed successfully",
      selectedField: field,
      detectedField,
      warning,
      score,
      strengths,
      suggestions,
      feedback,
      jdAnalysis: activeJDAnalysis,
      roleAnalysis,
      historyId: savedEntry?._id,
    })
  } catch (err) {
    console.error("analyseResume error:", err.message)
    res.status(500).json({ message: "Failed to analyse resume: " + err.message })
  }
}

const analyseJDFile = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "JD PDF is required" })
    const text = await extractTextFromPDF(req.file.path)
    res.json({ jdText: text.substring(0, 5000) })
  } catch (err) {
    res.status(500).json({ message: "Failed to parse JD file" })
  }
}

module.exports = { analyseResume, analyseJDFile, ROLE_REQUIREMENTS }
