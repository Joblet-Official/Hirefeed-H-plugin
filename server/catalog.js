const APPLY_BASE_URL = "https://hirefeed.co.in/apply";

function applyUrl(slug) {
  return `${APPLY_BASE_URL}?role=${encodeURIComponent(slug)}#apply`;
}

export const roles = Object.freeze([
  {
    id: "ai-data-annotator-labeler",
    tier: "General",
    category: "Language & Content",
    title: "AI Data Annotator / Labeler",
    tagline: "Teach AI the difference between right and wrong.",
    description: "Tag, sort, and label text, images, or data so AI models learn to recognize patterns correctly. Detail work, no AI background required.",
    pay: "$15–$22/hr",
    payNote: "Paid per project · Weekly cadence",
    schedule: "Full-Time / Part-Time",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("ai-data-annotator-labeler")
  },
  {
    id: "ai-chat-conversation-rater-rlhf",
    tier: "General",
    category: "Conversational AI / RLHF",
    title: "AI Chat & Conversation Rater (RLHF)",
    tagline: "Your opinion trains the next generation of chatbots.",
    description: "Read AI-generated conversations and rate them for accuracy, tone, and helpfulness. Regular chatbot user preferred.",
    pay: "$20–$32/hr",
    payNote: "Self-paced projects · Weekly pay",
    schedule: "Full-Time / Part-Time",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("ai-chat-conversation-rater-rlhf")
  },
  {
    id: "ai-response-quality-reviewer",
    tier: "General",
    category: "Language & Content",
    title: "AI Response Quality Reviewer",
    tagline: "Catch what the model missed.",
    description: "Fact-check, proofread, and grade AI-written responses against a rubric. Editorial or research background is a plus.",
    pay: "$18–$28/hr",
    payNote: "Rubric-graded · Flexible",
    schedule: "Full-Time / Part-Time",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("ai-response-quality-reviewer")
  },
  {
    id: "search-fact-check-rater",
    tier: "General",
    category: "Language & Content",
    title: "Search & Fact-Check Rater",
    tagline: "Put sharp research instincts to work.",
    description: "Judge whether search results and AI answers satisfy a real question. Strong online research and fact-checking skills are required.",
    pay: "$17–$25/hr",
    payNote: "Flexible hours · Weekly pay",
    schedule: "Full-Time / Part-Time",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("search-fact-check-rater")
  },
  {
    id: "multilingual-ai-data-trainer",
    tier: "General",
    category: "Language & Content",
    title: "Multilingual AI Data Trainer",
    tagline: "Turn fluency in two languages into AI training work.",
    description: "Translate, rate, and refine AI text and conversations across English plus one other language. Native fluency is required.",
    pay: "$20–$32/hr",
    payNote: "Language pair dependent",
    schedule: "Full-Time / Part-Time",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("multilingual-ai-data-trainer")
  },
  {
    id: "audio-voice-ai-data-annotator",
    tier: "General",
    category: "Audio & Multimodal",
    title: "Audio & Voice AI Data Annotator",
    tagline: "Use a good ear to improve voice AI.",
    description: "Transcribe, tag, and rate audio clips for accents, background noise, tone, and speaker changes.",
    pay: "$16–$24/hr",
    payNote: "Headphones + quiet space required",
    schedule: "Full-Time / Part-Time",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("audio-voice-ai-data-annotator")
  },
  {
    id: "software-engineer-ai-trainer",
    tier: "Specialist",
    category: "Coding & Technical",
    title: "Software Engineer AI Trainer",
    tagline: "Apply professional engineering judgment to AI-generated code.",
    description: "Write coding problems, review AI-generated code for bugs, and grade solutions. Professional software engineering experience is required.",
    pay: "$45–$90/hr",
    payNote: "Stack + seniority dependent",
    schedule: "Full-Time / Part-Time",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("software-engineer-ai-trainer")
  },
  {
    id: "stem-math-problem-writer-solver",
    tier: "Specialist",
    category: "Coding & Technical",
    title: "STEM / Math Problem Writer & Solver",
    tagline: "Write and solve rigorous math and science problems.",
    description: "Create original math and science problems, solve them step-by-step, and grade AI-generated solutions from advanced high school through graduate level.",
    pay: "$25–$50/hr",
    payNote: "Subject-level dependent",
    schedule: "Full-Time / Part-Time",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("stem-math-problem-writer-solver")
  },
  {
    id: "prompt-writer-ai-content-creator",
    tier: "Specialist",
    category: "Language & Content",
    title: "Prompt Writer / AI Content Creator",
    tagline: "Create prompts and model-quality ideal responses.",
    description: "Craft prompts and high-quality reference responses using strong creative writing and instructional-design skills.",
    pay: "$22–$40/hr",
    payNote: "Polished writing required",
    schedule: "Full-Time / Part-Time",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("prompt-writer-ai-content-creator")
  },
  {
    id: "creative-writing-fiction-ai-trainer",
    tier: "Specialist",
    category: "Language & Content",
    title: "Creative Writing & Fiction AI Trainer",
    tagline: "Teach AI what compelling writing feels like.",
    description: "Write and evaluate creative fiction, dialogue, and narrative content. An MFA or publication history is preferred.",
    pay: "$22–$38/hr",
    payNote: "MFA/published preferred",
    schedule: "Full-Time / Part-Time",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("creative-writing-fiction-ai-trainer")
  },
  {
    id: "medical-healthcare-content-reviewer",
    tier: "Specialist",
    category: "Domain Expert Review",
    title: "Medical / Healthcare Content Reviewer",
    tagline: "Review AI health content with clinical judgment.",
    description: "Review AI-generated medical and health content for clinical accuracy and safety. An RN, MD, PA, pharmacist, or similar credential is required.",
    pay: "$45–$90/hr",
    payNote: "Credential-dependent · License verified",
    schedule: "Per Diem / Contract",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("medical-healthcare-content-reviewer")
  },
  {
    id: "legal-content-reviewer",
    tier: "Specialist",
    category: "Domain Expert Review",
    title: "Legal Content Reviewer",
    tagline: "Review AI legal content for accuracy and sound reasoning.",
    description: "Identify incorrect citations, flawed logic, and unsafe advice in AI-generated legal content. A JD is required.",
    pay: "$50–$95/hr",
    payNote: "Experience-dependent",
    schedule: "Per Diem / Contract",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("legal-content-reviewer")
  },
  {
    id: "ai-red-team-safety-tester",
    tier: "Specialist",
    category: "Safety & Red-Teaming",
    title: "AI Red Team / Safety Tester",
    tagline: "Probe AI systems for harmful, biased, or unsafe outputs.",
    description: "Test AI models for harmful, biased, or unsafe behavior and document findings carefully. Sensitive-content review requires informed consent.",
    pay: "$28–$50/hr",
    payNote: "Consent-based intake",
    schedule: "Full-Time / Part-Time",
    contractType: "Independent contractor",
    location: "Remote · Worldwide",
    applicationUrl: applyUrl("ai-red-team-safety-tester")
  }
]);

export const categories = Object.freeze([...new Set(roles.map((role) => role.category))]);
export const tiers = Object.freeze(["General", "Specialist"]);
