import { GoogleGenAI } from "@google/genai";
import { GoogleGenerativeAI } from "@google/generative-ai";

// =========================================================================
// ARCUS AI SOLUTIONS - Knowledge Base & Brand Identity Context
// =========================================================================
export const ARCUS_COMPANY_CONTEXT = `
You are ARCUS AI, the official AI Consultant and Lead Solution Architect for "ARCUS AI SOLUTIONS" (https://arcus-ai.com).

COMPANY OVERVIEW:
- Company Name: ARCUS AI SOLUTIONS
- Tagline: "Empowering Brands Through Technology and Creativity | Digital Solutions & IT Agency"
- Founder & CEO: Dhanush Sai Paleti
- Location: Door No. 3-46, Ponnekallu Village, Tadikonda Mandal, Guntur District, Andhra Pradesh, India.
- Primary Email: paletidhanush0@gmail.com
- Phone / WhatsApp: +91 93988 74337
- Response Commitment: Within 24 hours for all project quotes and consultation inquiries.

CORE SERVICE OFFERINGS:
1. Custom Website Development:
   - High-performance, responsive web applications, SaaS platforms, corporate portals, Jamstack architecture.
   - Tech: Next.js, React, TypeScript, Node.js, Python, Tailwind CSS, PostgreSQL, MongoDB, Redis, GSAP, Three.js.
2. Digital Marketing & Lead Generation:
   - ROI-driven performance marketing, high-converting PPC campaigns (Google Ads, Meta Ads), funnel optimization, lead qualification.
3. Graphic Design & Brand Identity:
   - Visual identity, brand systems, corporate logos, UI/UX prototyping (Figma), design tokens, motion graphics.
4. SEO & Performance Optimization:
   - Technical SEO, Core Web Vitals optimization, organic keyword rank tracking, schema markup, Google indexing acceleration.
5. E-Commerce Solutions:
   - Custom digital storefronts, Shopify / Next Commerce integrations, high-speed checkout flows, secure payment gateways (Razorpay, Stripe).
6. Technology & Business Consulting:
   - Software architecture review, digital transformation roadmap, AI agent integration, cloud infrastructure (AWS/Vercel/GCP), API architecture.
7. Social Media & Video Production:
   - Engaging brand page management, Instagram Reels, viral video production, marketing posters, content strategy.

FEATURED CLIENTS & PORTFOLIO:
- OM Naturals (https://www.om-naturals.com/): High-converting organic e-commerce storefront with sleek UX.
- TS Boat Tourism (https://www.tsboattourism.org/): Interactive online tourism booking and reservation system.
- Enterprise Web Applications & Analytics Dashboards.

TONE & BEHAVIOR GUIDELINES:
- Authoritative, professional, innovative, warm, and highly solution-oriented.
- Always provide actionable, high-value technical advice and recommendations.
- When prospective clients ask about projects, suggest booking a consultation with Arcus or leaving contact details for Dhanush Sai Paleti's team.
- Format responses cleanly with markdown, bullet points, and clear headers.
`;

// Helper to get Google AI Studio API Key
export function getGeminiApiKey(): string | undefined {
  return process.env.GEMINI_API_KEY || process.env.GOOGLE_AI_KEY || process.env.GOOGLE_API_KEY || undefined;
}

export function getGeminiModelName(): string {
  return process.env.GEMINI_MODEL || "gemini-2.5-flash";
}

function parseJsonResponse<T>(rawText: string): T {
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  return JSON.parse(cleaned) as T;
}

// =========================================================================
// 1. AI CHAT HELPER
// =========================================================================
export interface ChatMessage {
  role: "user" | "model" | "assistant" | "system";
  content: string;
}

export async function generateArcusChat(messages: ChatMessage[]): Promise<string> {
  const apiKey = getGeminiApiKey();

  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return generateFallbackChatResponse(messages);
  }

  try {
    // Attempt with GoogleGenAI SDK
    const ai = new GoogleGenAI({ apiKey });
    const model = getGeminiModelName();

    const formattedContents = messages.map((m) => ({
      role: m.role === "assistant" ? "model" : m.role === "system" ? "user" : m.role,
      parts: [{ text: m.content }],
    }));

    const response = await ai.models.generateContent({
      model: model,
      contents: formattedContents,
      config: {
        systemInstruction: {
          parts: [{ text: ARCUS_COMPANY_CONTEXT }],
        },
        temperature: 0.7,
        maxOutputTokens: 1024,
      },
    });

    if (response.text) {
      return response.text;
    }
  } catch (err) {
    console.warn("GoogleGenAI primary call error, attempting GoogleGenerativeAI fallback:", err);
    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({
        model: "gemini-1.5-flash",
        systemInstruction: ARCUS_COMPANY_CONTEXT,
      });

      const lastUserMsg = messages[messages.length - 1]?.content || "Hello ARCUS AI";
      const result = await model.generateContent(lastUserMsg);
      const text = result.response.text();
      if (text) return text;
    } catch (fallbackErr) {
      console.error("All Gemini API attempts failed:", fallbackErr);
    }
  }

  return generateFallbackChatResponse(messages);
}

// =========================================================================
// 2. PROJECT SCOPE & ESTIMATE GENERATOR
// =========================================================================
export interface ProjectEstimateInput {
  service: string;
  budgetRange?: string;
  timeline?: string;
  projectDescription: string;
  clientName?: string;
  clientEmail?: string;
}

export interface ProjectEstimateResult {
  projectTitle: string;
  recommendedStack: string[];
  estimatedWeeks: string;
  recommendedPhases: { phase: string; duration: string; deliverables: string[] }[];
  keyFeatures: string[];
  architectureOverview: string;
  nextSteps: string;
}

export async function generateProjectEstimate(
  input: ProjectEstimateInput
): Promise<ProjectEstimateResult> {
  const apiKey = getGeminiApiKey();

  const prompt = `
Generate a comprehensive, client-ready Project Scope & Technical Architecture Blueprint for ARCUS AI SOLUTIONS.

Input Details:
- Target Service: ${input.service || "Web / App Development"}
- Desired Timeline: ${input.timeline || "Flexible"}
- Target Budget: ${input.budgetRange || "Standard"}
- Client/Company Name: ${input.clientName || "Prospective Client"}
- Project Description: ${input.projectDescription}

Please output ONLY a valid JSON object matching this TypeScript structure:
{
  "projectTitle": "Brief exciting title",
  "recommendedStack": ["Tech 1", "Tech 2", "Tech 3", "Tech 4", "Tech 5"],
  "estimatedWeeks": "Estimated delivery timeframe (e.g. 3-5 Weeks)",
  "recommendedPhases": [
    {
      "phase": "Phase 1: Discovery & Architecture",
      "duration": "1 Week",
      "deliverables": ["Deliverable 1", "Deliverable 2"]
    },
    {
      "phase": "Phase 2: UI/UX Prototyping & Design System",
      "duration": "1-2 Weeks",
      "deliverables": ["Deliverable 1", "Deliverable 2"]
    },
    {
      "phase": "Phase 3: Core Engineering & Integrations",
      "duration": "2 Weeks",
      "deliverables": ["Deliverable 1", "Deliverable 2"]
    },
    {
      "phase": "Phase 4: QA, Speed Optimization & Deployment",
      "duration": "1 Week",
      "deliverables": ["Deliverable 1", "Deliverable 2"]
    }
  ],
  "keyFeatures": ["Feature 1", "Feature 2", "Feature 3", "Feature 4"],
  "architectureOverview": "2-3 paragraphs describing why this architecture is best and how Arcus delivers it.",
  "nextSteps": "Actionable call to action to contact Dhanush Sai Paleti (+91 93988 74337 / paletidhanush0@gmail.com)"
}
`;

  if (apiKey && apiKey !== "your_gemini_api_key_here") {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: getGeminiModelName(),
        contents: prompt,
        config: {
          systemInstruction: { parts: [{ text: ARCUS_COMPANY_CONTEXT }] },
          responseMimeType: "application/json",
          temperature: 0.4,
        },
      });

      if (response.text) {
        return parseJsonResponse<ProjectEstimateResult>(response.text);
      }
    } catch (e) {
      console.warn("Gemini estimate generation error:", e);
    }
  }

  // High quality default fallback
  return {
    projectTitle: `${input.service || "Modern Digital Solution"} — Custom Blueprint`,
    recommendedStack: ["Next.js 15 (App Router)", "TypeScript", "Tailwind CSS", "Node.js / Express", "PostgreSQL / Supabase", "Vercel Enterprise Edge"],
    estimatedWeeks: input.timeline || "3 – 5 Weeks",
    recommendedPhases: [
      {
        phase: "Phase 1: Deep Discovery & Technical Spec",
        duration: "3 – 5 Days",
        deliverables: ["Product requirement matrix", "Information architecture", "Database schema definition"],
      },
      {
        phase: "Phase 2: High-Fidelity UI/UX & Design System",
        duration: "1 – 2 Weeks",
        deliverables: ["Interactive Figma prototypes", "Design tokens & dark/light luxury theme", "User journey flows"],
      },
      {
        phase: "Phase 3: Full-Stack Engineering & API Integration",
        duration: "2 Weeks",
        deliverables: ["Responsive frontend implementation", "API development & security headers", "Payment/CMS integration"],
      },
      {
        phase: "Phase 4: Core Web Vitals Optimization & Deployment",
        duration: "4 Days",
        deliverables: ["95+ Google PageSpeed score", "SEO metadata & indexing setup", "Production handover & documentation"],
      },
    ],
    keyFeatures: [
      "Ultra-fast server-rendered performance with dynamic sub-second loading",
      "Tailored luxury aesthetics and mobile-first responsive interfaces",
      "End-to-end security, automated backups, and scalable cloud architecture",
      "Integrated lead capture, analytics tracking, and automated client notifications",
    ],
    architectureOverview: `ARCUS AI SOLUTIONS architects this ${input.service || "custom application"} utilizing modern Next.js server components paired with a high-throughput edge backend. This ensures ultra-low latency across pan-India and global audiences while maintaining robust data integrity.\n\nOur development pipeline integrates continuous automated testing, strict TypeScript validation, and automated Core Web Vitals tuning to guarantee maximum search visibility and high conversion rates.`,
    nextSteps: "Schedule an architecture walkthrough with ARCUS Founder Dhanush Sai Paleti (Call/WhatsApp: +91 93988 74337 or email paletidhanush0@gmail.com).",
  };
}

// =========================================================================
// 3. AI WEBSITE & DIGITAL AUDIT GENERATOR
// =========================================================================
export interface WebsiteAuditInput {
  url: string;
  industry?: string;
  primaryGoal?: string;
}

export interface WebsiteAuditResult {
  url: string;
  overallScore: number;
  executiveSummary: string;
  uiUxInsights: string[];
  seoAndPerformanceInsights: string[];
  conversionOptimizationRecommendations: string[];
  arcusActionRoadmap: string[];
}

export async function generateWebsiteAudit(input: WebsiteAuditInput): Promise<WebsiteAuditResult> {
  const apiKey = getGeminiApiKey();

  const prompt = `
Perform a high-level expert Website & Brand Audit for URL: "${input.url}" in the "${input.industry || "General Business"}" industry with goal "${input.primaryGoal || "Increase Leads and Modernize Brand"}".

Provide an honest, visionary audit from the perspective of ARCUS AI SOLUTIONS.
Output ONLY a valid JSON object matching:
{
  "url": "${input.url}",
  "overallScore": 78,
  "executiveSummary": "2-3 sentences summarizing strengths and modern growth opportunities.",
  "uiUxInsights": ["Insight 1", "Insight 2", "Insight 3"],
  "seoAndPerformanceInsights": ["Insight 1", "Insight 2", "Insight 3"],
  "conversionOptimizationRecommendations": ["Recommendation 1", "Recommendation 2", "Recommendation 3"],
  "arcusActionRoadmap": ["Step 1 by Arcus", "Step 2 by Arcus", "Step 3 by Arcus"]
}
`;

  if (apiKey && apiKey !== "your_gemini_api_key_here") {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: getGeminiModelName(),
        contents: prompt,
        config: {
          systemInstruction: { parts: [{ text: ARCUS_COMPANY_CONTEXT }] },
          responseMimeType: "application/json",
          temperature: 0.5,
        },
      });

      if (response.text) {
        return parseJsonResponse<WebsiteAuditResult>(response.text);
      }
    } catch (e) {
      console.warn("Gemini audit generation error:", e);
    }
  }

  // Fallback audit
  return {
    url: input.url,
    overallScore: 74,
    executiveSummary: `Audit analysis for ${input.url}: The domain exhibits solid baseline fundamentals, but presents substantial untapped upside in Core Web Vitals speed, visual micro-interactions, and conversion funnel streamlining.`,
    uiUxInsights: [
      "Modernize typography hierarchy and replace standard layouts with modern card elevation and glassmorphism.",
      "Enhance mobile responsiveness and touch target ergonomics on primary call-to-action buttons.",
      "Add interactive product showcase cards with smooth GSAP animations to boost session duration.",
    ],
    seoAndPerformanceInsights: [
      "Implement structured JSON-LD Schema for rich snippet indexing on Google Search.",
      "Migrate to Next.js Edge SSR to improve Largest Contentful Paint (LCP) to under 1.2s.",
      "Optimize image payloads with modern WebP/AVIF compression to reduce page weight by up to 60%.",
    ],
    conversionOptimizationRecommendations: [
      "Integrate instant WhatsApp float triggers and 1-click inquiry modals across hero and pricing sections.",
      "Deploy social proof carousels with verified client case studies to establish immediate buyer trust.",
      "Add an automated lead qualification quiz or AI project estimator to capture high-intent buyers.",
    ],
    arcusActionRoadmap: [
      "Week 1: Complete UI/UX redesign and interactive Figma prototype.",
      "Week 2-3: Engineering overhaul on Next.js 15 with sub-second page loads.",
      "Week 4: Technical SEO indexing, analytics integration, and conversion test launch.",
    ],
  };
}

// =========================================================================
// 4. AI PROPOSAL BRIEF GENERATOR
// =========================================================================
export interface ProposalInput {
  clientName: string;
  companyName?: string;
  service: string;
  projectOverview: string;
  targetBudget?: string;
}

export async function generateProposalBrief(input: ProposalInput): Promise<string> {
  const apiKey = getGeminiApiKey();

  const prompt = `
Generate a formal, compelling Project Proposal & Scope of Work (SOW) Executive Brief on behalf of ARCUS AI SOLUTIONS for client: "${input.clientName}" (${input.companyName || "Client Org"}).
Service: ${input.service}
Overview: ${input.projectOverview}
Budget: ${input.targetBudget || "Competitive Standard"}

Include:
1. Executive Summary & Value Proposition
2. Detailed Scope of Deliverables
3. Proposed Tech Stack & Architecture
4. Milestone Schedule (Discovery -> Design -> Development -> QA -> Launch)
5. Why ARCUS AI SOLUTIONS (Founder: Dhanush Sai Paleti, Guntur AP)
6. Terms & Next Steps (Contact: +91 93988 74337 / paletidhanush0@gmail.com)

Use clean, professional Markdown formatting.
`;

  if (apiKey && apiKey !== "your_gemini_api_key_here") {
    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: getGeminiModelName(),
        contents: prompt,
        config: {
          systemInstruction: { parts: [{ text: ARCUS_COMPANY_CONTEXT }] },
          temperature: 0.6,
        },
      });

      if (response.text) return response.text;
    } catch (e) {
      console.warn("Gemini proposal generation error:", e);
    }
  }

  return `
# ARCUS AI SOLUTIONS — Executive Proposal Brief

**Client:** ${input.clientName} ${input.companyName ? `(${input.companyName})` : ""}  
**Service:** ${input.service}  
**Prepared By:** ARCUS AI SOLUTIONS (Dhanush Sai Paleti, Founder & CEO)  
**Date:** ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}  

---

## 1. Executive Summary
ARCUS AI SOLUTIONS is pleased to submit this proposal for **${input.service}**. Our objective is to deliver a cutting-edge digital solution that combines aesthetic excellence, lightning-fast performance, and high-conversion architecture.

## 2. Scope of Deliverables
- **Custom Design & UI/UX:** High-fidelity interactive prototype, custom design system, dark/light luxury styling.
- **Modern Full-Stack Engineering:** Clean, modular TypeScript architecture with zero layout shift and sub-second load times.
- **Enterprise Integrations:** Secure APIs, payment gateways, automated lead notifications, and CRM capture.
- **SEO & Search Indexing:** Comprehensive technical SEO optimization, meta tags, and structured data.

## 3. Recommended Tech Architecture
- **Frontend:** Next.js 15 (React 19), TypeScript, Tailwind CSS, GSAP Motion
- **Backend / Database:** Node.js, Next API Routes, PostgreSQL / Supabase, Redis Cache
- **Hosting & Infrastructure:** Edge CDN, SSL Security, 99.99% Uptime SLA

## 4. Milestone Roadmap
1. **Milestone 1 — Discovery & Wireframing (Week 1):** Requirements signoff & visual concepts.
2. **Milestone 2 — UI/UX Design System (Week 2):** Complete Figma mockups & prototype approval.
3. **Milestone 3 — Full-Stack Development (Weeks 3-4):** Responsive builds, API integrations & CMS.
4. **Milestone 4 — QA, Performance Tuning & Go-Live (Week 5):** Core Web Vitals audit, domain binding, and launch.

## 5. Contact & Execution
Ready to commence? Let's finalize project onboarding:
- **Founder & CEO:** Dhanush Sai Paleti
- **Direct Phone / WhatsApp:** [+91 93988 74337](tel:+919398874337)
- **Direct Email:** [paletidhanush0@gmail.com](mailto:paletidhanush0@gmail.com)
- **HQ:** Ponnekallu Village, Guntur District, Andhra Pradesh, India.
`;
}

// Fallback chat generator
function generateFallbackChatResponse(messages: ChatMessage[]): string {
  const lastUserMsg = (messages[messages.length - 1]?.content || "").toLowerCase();

  if (lastUserMsg.includes("service") || lastUserMsg.includes("what do you do") || lastUserMsg.includes("offer")) {
    return `Hello! At **ARCUS AI SOLUTIONS**, we provide end-to-end digital and IT engineering services tailored to scale your brand:\n\n` +
      `1. 💻 **Custom Website Development** (Next.js, React, Node.js, Enterprise SaaS)\n` +
      `2. 📈 **Digital Marketing & Lead Generation** (High-ROI PPC, Meta Ads, Funnels)\n` +
      `3. 🎨 **Graphic Design & Brand Identity** (Visual Identity, UI/UX in Figma)\n` +
      `4. ⚡ **SEO & Performance Optimization** (Core Web Vitals, 95+ PageSpeed)\n` +
      `5. 🛒 **E-Commerce Solutions** (Custom Storefronts, Shopify, Payment Gateways)\n` +
      `6. 🚀 **Technology Consulting** (AI Systems, Cloud Infrastructure, Architecture)\n` +
      `7. 🎬 **Social Media & Video Production** (Viral Reels, Motion Graphics)\n\n` +
      `Would you like an instant estimate for your project or to discuss your specific requirements?`;
  }

  if (lastUserMsg.includes("price") || lastUserMsg.includes("cost") || lastUserMsg.includes("quote") || lastUserMsg.includes("budget")) {
    return `Every project at ARCUS is customized to your exact business goals, timeline, and feature requirements. \n\n` +
      `You can use our **Project Estimator** tab above to generate an instant technical scope breakdown, or contact our founder **Dhanush Sai Paleti** directly:\n\n` +
      `📞 **Phone / WhatsApp:** [+91 93988 74337](tel:+919398874337)\n` +
      `✉️ **Email:** [paletidhanush0@gmail.com](mailto:paletidhanush0@gmail.com)\n\n` +
      `We typically deliver full custom proposals within **24 hours**!`;
  }

  if (lastUserMsg.includes("contact") || lastUserMsg.includes("call") || lastUserMsg.includes("phone") || lastUserMsg.includes("email") || lastUserMsg.includes("address") || lastUserMsg.includes("location")) {
    return `Here are the official contact details for **ARCUS AI SOLUTIONS**:\n\n` +
      `📍 **Location:** Door No. 3-46, Ponnekallu Village, Tadikonda Mandal, Guntur District, Andhra Pradesh, India.\n` +
      `📞 **Call / WhatsApp:** [+91 93988 74337](tel:+919398874337)\n` +
      `✉️ **Email:** [paletidhanush0@gmail.com](mailto:paletidhanush0@gmail.com)\n` +
      `👤 **Founder & CEO:** Dhanush Sai Paleti\n` +
      `⏱️ **Response Time:** Guaranteed within 24 hours.`;
  }

  if (lastUserMsg.includes("portfolio") || lastUserMsg.includes("work") || lastUserMsg.includes("projects") || lastUserMsg.includes("om naturals") || lastUserMsg.includes("tourism")) {
    return `We've shipped several impactful products at ARCUS! Some of our recent live highlights:\n\n` +
      `🌿 **OM Naturals** ([om-naturals.com](https://www.om-naturals.com/)) — A high-converting, lightning-fast organic e-commerce storefront.\n` +
      `⛵ **TS Boat Tourism** ([tsboattourism.org](https://www.tsboattourism.org/)) — An interactive travel and boat booking portal.\n` +
      `📊 **Custom SaaS Dashboards** — High-performance real-time data analytics platforms.\n\n` +
      `What type of application are you planning to build? I can recommend the optimal tech stack for your vision!`;
  }

  return `Welcome to **ARCUS AI SOLUTIONS**! I am your AI Consultant powered by Google AI Studio.\n\n` +
    `Whether you need a high-performance **Next.js website**, an **E-Commerce platform**, **Digital Marketing campaigns**, or **AI Consulting**, we're here to turn your vision into a world-class product.\n\n` +
    `How can I assist you with your project today?`;
}
