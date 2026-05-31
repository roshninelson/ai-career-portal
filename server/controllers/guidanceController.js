const Anthropic = require("@anthropic-ai/sdk")

let anthropic = null

const getClient = () => {
  if (!anthropic) {
    anthropic = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  }
  return anthropic
}

const generateGuidance = async (req, res) => {
  try {
    const { resumeText, targetRole, skills = [], currentField = "technology" } = req.body

    if (!targetRole) {
      return res.status(400).json({ message: "Target role is required" })
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      // Return mock data if no API key set
      return res.json(mockGuidance(targetRole))
    }

    const prompt = `You are a senior career coach and technical recruiter. Analyse the following resume context and provide a comprehensive, personalised career roadmap.

TARGET ROLE: ${targetRole}
CURRENT FIELD: ${currentField}
DETECTED SKILLS: ${skills.join(", ") || "Not detected"}
${resumeText ? `RESUME SNIPPET: ${resumeText.substring(0, 1000)}` : ""}

Respond ONLY with a valid JSON object (no markdown, no code fences) with this exact structure:
{
  "summary": "2-3 sentence personalised summary of current standing",
  "readinessLevel": "Beginner|Intermediate|Advanced",
  "skillsToLearn": [
    { "skill": "Skill Name", "priority": "High|Medium|Low", "reason": "Why this skill matters" }
  ],
  "recommendedProjects": [
    { "name": "Project name", "description": "What to build", "impact": "Why it helps" }
  ],
  "certifications": [
    { "name": "Cert name", "provider": "Platform", "duration": "Time estimate" }
  ],
  "learningRoadmap": [
    { "phase": "Month 1-2", "focus": "What to focus on", "milestones": ["milestone 1", "milestone 2"] }
  ],
  "careerPaths": ["Path 1", "Path 2", "Path 3"],
  "interviewTopics": ["Topic 1", "Topic 2", "Topic 3", "Topic 4", "Topic 5"],
  "salaryRange": "Approximate range for ${targetRole} in India",
  "timelineToReady": "Estimated time to be job-ready"
}`

    const client = getClient()

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    })

    const raw = message.content[0].text.trim()
    const guidance = JSON.parse(raw)

    res.json({ guidance, targetRole })
  } catch (err) {
    console.error("generateGuidance error:", err)

    // If API fails, return mock data so UI still works
    if (req.body.targetRole) {
      return res.json(mockGuidance(req.body.targetRole))
    }

    res.status(500).json({ message: "Failed to generate guidance" })
  }
}

const mockGuidance = (role) => ({
  guidance: {
    summary: `You're on a solid path towards becoming a ${role}. Your current skill set shows promise, and with focused effort over the next 3-6 months, you'll be competitive in the job market.`,
    readinessLevel: "Intermediate",
    skillsToLearn: [
      { skill: "TypeScript", priority: "High", reason: "Expected in most modern frontend/fullstack roles" },
      { skill: "Docker", priority: "High", reason: "Containerisation is a core DevOps & backend skill" },
      { skill: "System Design", priority: "Medium", reason: "Required for senior-level interviews" },
      { skill: "Testing (Jest/Pytest)", priority: "Medium", reason: "Shows production readiness" },
    ],
    recommendedProjects: [
      { name: "Full-Stack SaaS App", description: "Build a small SaaS with auth, payments, and a dashboard", impact: "Demonstrates end-to-end product thinking" },
      { name: "Open Source Contribution", description: "Contribute to a popular GitHub repo in your stack", impact: "Proves collaborative coding skills and visibility" },
      { name: "Portfolio Website", description: "Professional portfolio with case studies", impact: "First thing recruiters check" },
    ],
    certifications: [
      { name: "AWS Cloud Practitioner", provider: "Amazon Web Services", duration: "1 month" },
      { name: "Google Data Analytics", provider: "Google/Coursera", duration: "6 months" },
      { name: "Meta Frontend Developer", provider: "Meta/Coursera", duration: "7 months" },
    ],
    learningRoadmap: [
      { phase: "Month 1-2", focus: "Foundation & Core Skills", milestones: ["Complete top-priority skill courses", "Build 1 project"] },
      { phase: "Month 3-4", focus: "Advanced Topics & Projects", milestones: ["Finish 2 portfolio projects", "Start open source contribution"] },
      { phase: "Month 5-6", focus: "Interview Prep & Applications", milestones: ["Apply to 20+ jobs", "Complete 10 mock interviews"] },
    ],
    careerPaths: [`Junior ${role}`, `Mid-level ${role}`, `Senior ${role}`, "Tech Lead", "Engineering Manager"],
    interviewTopics: ["Data Structures & Algorithms", "System Design Basics", "JavaScript / Python fundamentals", "Behavioural questions (STAR method)", "Project walkthroughs"],
    salaryRange: "₹4L – ₹12L per annum (fresher to 2 years), ₹12L – ₹25L (3-5 years)",
    timelineToReady: "3 to 6 months with consistent daily practice",
  },
  targetRole: role,
})

module.exports = { generateGuidance }
