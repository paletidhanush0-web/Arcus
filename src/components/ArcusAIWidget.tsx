"use client";

import React, { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface EstimateResult {
  projectTitle: string;
  recommendedStack: string[];
  estimatedWeeks: string;
  recommendedPhases: { phase: string; duration: string; deliverables: string[] }[];
  keyFeatures: string[];
  architectureOverview: string;
  nextSteps: string;
}

interface AuditResult {
  url: string;
  overallScore: number;
  executiveSummary: string;
  uiUxInsights: string[];
  seoAndPerformanceInsights: string[];
  conversionOptimizationRecommendations: string[];
  arcusActionRoadmap: string[];
}

export default function ArcusAIWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"chat" | "estimator" | "audit">("chat");

  // Chat state
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content:
        "Welcome to **ARCUS AI SOLUTIONS**! I am your AI Consultant powered by Google AI Studio.\n\nAsk me anything about our custom web/app development, digital marketing, portfolio, tech stack, or request an instant scope estimate!",
    },
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatBottomRef = useRef<HTMLDivElement>(null);

  // Estimator state
  const [estService, setEstService] = useState("Custom Website Development");
  const [estBudget, setEstBudget] = useState("Flexible / Undecided");
  const [estTimeline, setEstTimeline] = useState("3 – 5 Weeks (Standard)");
  const [estDescription, setEstDescription] = useState("");
  const [estResult, setEstResult] = useState<EstimateResult | null>(null);
  const [estError, setEstError] = useState<string | null>(null);
  const [isEstLoading, setIsEstLoading] = useState(false);

  // Audit state
  const [auditUrl, setAuditUrl] = useState("");
  const [auditIndustry, setAuditIndustry] = useState("E-Commerce & Retail");
  const [auditGoal, setAuditGoal] = useState("Increase Leads & Conversions");
  const [auditResult, setAuditResult] = useState<AuditResult | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [isAuditLoading, setIsAuditLoading] = useState(false);

  // Quick suggestion prompts
  const suggestions = [
    "What services does Arcus offer?",
    "What tech stack do you recommend for SaaS?",
    "Tell me about OM Naturals project",
    "How can I contact Dhanush Sai Paleti?",
  ];

  useEffect(() => {
    if (activeTab === "chat" && chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isChatLoading, activeTab]);

  // Handle Chat Submit
  const handleSendChat = async (userMsgText?: string) => {
    const textToSend = userMsgText || chatInput;
    if (!textToSend.trim() || isChatLoading) return;

    const newMessages: Message[] = [...messages, { role: "user", content: textToSend }];
    setMessages(newMessages);
    setChatInput("");
    setIsChatLoading(true);

    try {
      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            content: m.content,
          })),
        }),
      });

      const data = await res.json();
      if (data.success && data.reply) {
        setMessages((prev) => [...prev, { role: "assistant", content: data.reply }]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content:
              "We're here to help! Reach out directly to founder Dhanush Sai Paleti at **+91 93988 74337** or **paletidhanush0@gmail.com** for immediate project onboarding.",
          },
        ]);
      }
    } catch (err) {
      console.error("Chat error:", err);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Thank you for your message! Our engineering team responds within 24 hours. You can also connect via WhatsApp at [+91 93988 74337](tel:+919398874337).",
        },
      ]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Handle Estimator Submit
  const handleGenerateEstimate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!estDescription.trim() || isEstLoading) return;

    setIsEstLoading(true);
    setEstResult(null);
    setEstError(null);

    try {
      const res = await fetch("/api/ai/estimate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          service: estService,
          budgetRange: estBudget,
          timeline: estTimeline,
          projectDescription: estDescription,
        }),
      });

      const json = await res.json();
      if (json.success && json.data) {
        setEstResult(json.data);
      } else {
        setEstError(json.error || "Unable to generate project blueprint right now. Please try again.");
      }
    } catch (err) {
      console.error("Estimate error:", err);
      setEstError("Network error while generating blueprint. Please try again.");
    } finally {
      setIsEstLoading(false);
    }
  };

  // Handle Audit Submit
  const handleGenerateAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auditUrl.trim() || isAuditLoading) return;

    setIsAuditLoading(true);
    setAuditResult(null);
    setAuditError(null);

    try {
      const res = await fetch("/api/ai/audit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: auditUrl,
          industry: auditIndustry,
          primaryGoal: auditGoal,
        }),
      });

      const json = await res.json();
      if (json.success && json.data) {
        setAuditResult(json.data);
      } else {
        setAuditError(json.error || "Unable to complete site audit right now. Please try again.");
      }
    } catch (err) {
      console.error("Audit error:", err);
      setAuditError("Network error while running site audit. Please try again.");
    } finally {
      setIsAuditLoading(false);
    }
  };

  return (
    <>
      {/* ── Floating Launcher Trigger Pill ── */}
      <div className="arcus-ai-trigger-container" style={{ position: "fixed", bottom: "28px", right: "28px", zIndex: 9999 }}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="arcus-ai-trigger-btn"
          aria-label="Open ARCUS AI Studio Assistant"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            padding: "12px 22px",
            background: "linear-gradient(135deg, rgba(20, 20, 30, 0.95), rgba(10, 10, 15, 0.98))",
            color: "#FFFFFF",
            borderRadius: "9999px",
            border: "1px solid rgba(212, 168, 83, 0.4)",
            boxShadow: "0 10px 30px -5px rgba(0, 0, 0, 0.7), 0 0 20px rgba(212, 168, 83, 0.25)",
            cursor: "pointer",
            backdropFilter: "blur(12px)",
            transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
            fontFamily: "'Outfit', sans-serif",
            fontSize: "0.95rem",
            fontWeight: 600,
          }}
        >
          <span
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "24px",
              height: "24px",
              borderRadius: "50%",
              background: "linear-gradient(135deg, #d4a853, #9e7326)",
              color: "#0a0a0f",
              fontSize: "13px",
              boxShadow: "0 0 10px rgba(212, 168, 83, 0.6)",
            }}
          >
            ✦
          </span>
          <span>ARCUS AI Hub</span>
          <span
            style={{
              padding: "2px 7px",
              borderRadius: "12px",
              background: "rgba(212, 168, 83, 0.15)",
              color: "#e6c587",
              fontSize: "0.72rem",
              border: "1px solid rgba(212, 168, 83, 0.3)",
              letterSpacing: "0.5px",
            }}
          >
            Gemini
          </span>
        </button>
      </div>

      {/* ── AI Hub Modal Window ── */}
      {isOpen && (
        <div
          className="arcus-ai-modal"
          style={{
            position: "fixed",
            bottom: "85px",
            right: "28px",
            width: "min(460px, calc(100vw - 32px))",
            height: "640px",
            maxHeight: "calc(100vh - 120px)",
            background: "linear-gradient(180deg, #12131a 0%, #0a0b10 100%)",
            border: "1px solid rgba(212, 168, 83, 0.25)",
            borderRadius: "20px",
            boxShadow: "0 25px 60px rgba(0, 0, 0, 0.85), 0 0 30px rgba(212, 168, 83, 0.15)",
            display: "flex",
            flexDirection: "column",
            zIndex: 10000,
            overflow: "hidden",
            backdropFilter: "blur(20px)",
            animation: "modalFadeIn 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards",
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: "16px 20px",
              borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              background: "rgba(20, 22, 32, 0.7)",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <div
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "8px",
                  background: "linear-gradient(135deg, #d4a853 0%, #7d591a 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#0a0a0f",
                  fontWeight: 900,
                  fontSize: "14px",
                }}
              >
                A
              </div>
              <div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: "0.98rem", color: "#FFFFFF", letterSpacing: "0.5px" }}>
                  ARCUS AI Studio
                </div>
                <div style={{ fontSize: "0.72rem", color: "#d4a853", display: "flex", alignItems: "center", gap: "5px" }}>
                  <span style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#4ade80", display: "inline-block" }}></span>
                  Google Gemini Live Assistant
                </div>
              </div>
            </div>

            <button
              onClick={() => setIsOpen(false)}
              style={{
                background: "rgba(255, 255, 255, 0.05)",
                border: "none",
                color: "rgba(255, 255, 255, 0.6)",
                borderRadius: "50%",
                width: "28px",
                height: "28px",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                fontSize: "16px",
              }}
              aria-label="Close AI Hub"
            >
              ✕
            </button>
          </div>

          {/* Navigation Tabs */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(3, 1fr)",
              background: "rgba(10, 11, 16, 0.9)",
              borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
              padding: "4px",
            }}
          >
            <button
              onClick={() => setActiveTab("chat")}
              style={{
                padding: "8px 0",
                fontSize: "0.82rem",
                fontWeight: activeTab === "chat" ? 600 : 400,
                color: activeTab === "chat" ? "#d4a853" : "rgba(255, 255, 255, 0.5)",
                background: activeTab === "chat" ? "rgba(212, 168, 83, 0.12)" : "transparent",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              💬 AI Consultant
            </button>
            <button
              onClick={() => setActiveTab("estimator")}
              style={{
                padding: "8px 0",
                fontSize: "0.82rem",
                fontWeight: activeTab === "estimator" ? 600 : 400,
                color: activeTab === "estimator" ? "#d4a853" : "rgba(255, 255, 255, 0.5)",
                background: activeTab === "estimator" ? "rgba(212, 168, 83, 0.12)" : "transparent",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              ⚡ Estimator
            </button>
            <button
              onClick={() => setActiveTab("audit")}
              style={{
                padding: "8px 0",
                fontSize: "0.82rem",
                fontWeight: activeTab === "audit" ? 600 : 400,
                color: activeTab === "audit" ? "#d4a853" : "rgba(255, 255, 255, 0.5)",
                background: activeTab === "audit" ? "rgba(212, 168, 83, 0.12)" : "transparent",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              🔍 Site Audit
            </button>
          </div>

          {/* Content Area */}
          <div style={{ flex: 1, overflowY: "auto", padding: "16px", display: "flex", flexDirection: "column" }}>
            {/* ── TAB 1: AI CHAT ── */}
            {activeTab === "chat" && (
              <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "12px", paddingRight: "4px" }}>
                  {messages.map((m, idx) => (
                    <div
                      key={idx}
                      style={{
                        alignSelf: m.role === "user" ? "flex-end" : "flex-start",
                        maxWidth: "88%",
                        padding: "12px 16px",
                        borderRadius: m.role === "user" ? "16px 16px 2px 16px" : "16px 16px 16px 2px",
                        background: m.role === "user" ? "linear-gradient(135deg, #d4a853 0%, #9e7326 100%)" : "rgba(255, 255, 255, 0.05)",
                        color: m.role === "user" ? "#0a0a0f" : "#e2e8f0",
                        fontSize: "0.88rem",
                        lineHeight: 1.6,
                        border: m.role === "user" ? "none" : "1px solid rgba(255, 255, 255, 0.08)",
                        whiteSpace: "pre-wrap",
                        boxShadow: m.role === "user" ? "0 4px 15px rgba(212, 168, 83, 0.25)" : "none",
                      }}
                    >
                      {m.content}
                    </div>
                  ))}

                  {isChatLoading && (
                    <div
                      style={{
                        alignSelf: "flex-start",
                        padding: "10px 16px",
                        borderRadius: "16px 16px 16px 2px",
                        background: "rgba(255, 255, 255, 0.05)",
                        border: "1px solid rgba(255, 255, 255, 0.08)",
                        display: "flex",
                        gap: "6px",
                        alignItems: "center",
                      }}
                    >
                      <span className="dot-pulse" style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#d4a853" }}></span>
                      <span className="dot-pulse" style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#d4a853", animationDelay: "0.2s" }}></span>
                      <span className="dot-pulse" style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#d4a853", animationDelay: "0.4s" }}></span>
                      <span style={{ fontSize: "0.75rem", color: "#d4a853", marginLeft: "6px" }}>Gemini is thinking…</span>
                    </div>
                  )}
                  <div ref={chatBottomRef} />
                </div>

                {/* Suggestions */}
                {messages.length < 3 && (
                  <div style={{ marginTop: "12px", marginBottom: "8px", display: "flex", flexWrap: "wrap", gap: "6px" }}>
                    {suggestions.map((s, i) => (
                      <button
                        key={i}
                        onClick={() => handleSendChat(s)}
                        style={{
                          fontSize: "0.74rem",
                          padding: "5px 10px",
                          borderRadius: "14px",
                          background: "rgba(255, 255, 255, 0.04)",
                          border: "1px solid rgba(212, 168, 83, 0.2)",
                          color: "#e2e8f0",
                          cursor: "pointer",
                          textAlign: "left",
                        }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                {/* Input Area */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendChat();
                  }}
                  style={{
                    display: "flex",
                    gap: "8px",
                    marginTop: "8px",
                    borderTop: "1px solid rgba(255, 255, 255, 0.08)",
                    paddingTop: "12px",
                  }}
                >
                  <input
                    type="text"
                    placeholder="Ask ARCUS AI about your project…"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    disabled={isChatLoading}
                    style={{
                      flex: 1,
                      padding: "10px 14px",
                      borderRadius: "10px",
                      background: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid rgba(255, 255, 255, 0.12)",
                      color: "#FFFFFF",
                      fontSize: "0.85rem",
                      outline: "none",
                    }}
                  />
                  <button
                    type="submit"
                    disabled={isChatLoading || !chatInput.trim()}
                    style={{
                      padding: "0 16px",
                      borderRadius: "10px",
                      background: "linear-gradient(135deg, #d4a853 0%, #9e7326 100%)",
                      color: "#0a0a0f",
                      border: "none",
                      fontWeight: 700,
                      cursor: "pointer",
                      fontSize: "0.88rem",
                      opacity: isChatLoading || !chatInput.trim() ? 0.5 : 1,
                    }}
                  >
                    Send
                  </button>
                </form>
              </div>
            )}

            {/* ── TAB 2: ESTIMATOR ── */}
            {activeTab === "estimator" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {!estResult ? (
                  <form onSubmit={handleGenerateEstimate} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div style={{ fontSize: "0.82rem", color: "rgba(255, 255, 255, 0.7)", lineHeight: 1.5 }}>
                      Tell us what you want to build and Google Gemini will generate a technical architecture, recommended stack, and roadmap!
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.75rem", color: "#d4a853", marginBottom: "4px" }}>Service Category</label>
                      <select
                        value={estService}
                        onChange={(e) => setEstService(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          background: "rgba(255, 255, 255, 0.05)",
                          border: "1px solid rgba(255, 255, 255, 0.12)",
                          color: "#FFFFFF",
                          fontSize: "0.85rem",
                          colorScheme: "dark",
                        }}
                      >
                        <option value="Custom Website Development">Custom Website Development</option>
                        <option value="Mobile App Development">Mobile App Development</option>
                        <option value="E-Commerce Solutions">E-Commerce Solutions</option>
                        <option value="UI/UX Design & Brand Identity">UI/UX Design &amp; Brand Identity</option>
                        <option value="Digital Marketing & Lead Generation">Digital Marketing &amp; Lead Generation</option>
                        <option value="Technology & AI Consulting">Technology &amp; AI Consulting</option>
                      </select>
                    </div>

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
                      <div>
                        <label style={{ display: "block", fontSize: "0.75rem", color: "#d4a853", marginBottom: "4px" }}>Target Timeline</label>
                        <select
                          value={estTimeline}
                          onChange={(e) => setEstTimeline(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "8px 12px",
                            borderRadius: "8px",
                            background: "rgba(255, 255, 255, 0.05)",
                            border: "1px solid rgba(255, 255, 255, 0.12)",
                            color: "#FFFFFF",
                            fontSize: "0.85rem",
                            colorScheme: "dark",
                          }}
                        >
                          <option value="1 – 2 Weeks (Rush MVP)">1 – 2 Weeks (Rush MVP)</option>
                          <option value="3 – 5 Weeks (Standard)">3 – 5 Weeks (Standard)</option>
                          <option value="6 – 10 Weeks (Enterprise)">6 – 10 Weeks (Enterprise)</option>
                          <option value="Flexible">Flexible</option>
                        </select>
                      </div>

                      <div>
                        <label style={{ display: "block", fontSize: "0.75rem", color: "#d4a853", marginBottom: "4px" }}>Budget Range</label>
                        <select
                          value={estBudget}
                          onChange={(e) => setEstBudget(e.target.value)}
                          style={{
                            width: "100%",
                            padding: "8px 12px",
                            borderRadius: "8px",
                            background: "rgba(255, 255, 255, 0.05)",
                            border: "1px solid rgba(255, 255, 255, 0.12)",
                            color: "#FFFFFF",
                            fontSize: "0.85rem",
                            colorScheme: "dark",
                          }}
                        >
                          <option value="₹25k – ₹60k (Startup MVP)">₹25k – ₹60k (Startup MVP)</option>
                          <option value="₹60k – ₹1.5L (Growth & E-comm)">₹60k – ₹1.5L (Growth &amp; E-comm)</option>
                          <option value="₹1.5L – ₹4L+ (Enterprise Custom)">₹1.5L – ₹4L+ (Enterprise Custom)</option>
                          <option value="Flexible / Undecided">Flexible / Undecided</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.75rem", color: "#d4a853", marginBottom: "4px" }}>Project Idea / Requirements *</label>
                      <textarea
                        rows={3}
                        placeholder="e.g. A high-end fashion e-commerce store with WhatsApp checkout and instant AI recommendations..."
                        value={estDescription}
                        onChange={(e) => setEstDescription(e.target.value)}
                        required
                        style={{
                          width: "100%",
                          padding: "10px 12px",
                          borderRadius: "8px",
                          background: "rgba(255, 255, 255, 0.05)",
                          border: "1px solid rgba(255, 255, 255, 0.12)",
                          color: "#FFFFFF",
                          fontSize: "0.85rem",
                          resize: "none",
                        }}
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={isEstLoading || !estDescription.trim()}
                      style={{
                        padding: "12px",
                        borderRadius: "10px",
                        background: "linear-gradient(135deg, #d4a853 0%, #9e7326 100%)",
                        color: "#0a0a0f",
                        border: "none",
                        fontWeight: 700,
                        fontSize: "0.9rem",
                        cursor: "pointer",
                        opacity: isEstLoading || !estDescription.trim() ? 0.6 : 1,
                        boxShadow: "0 4px 15px rgba(212, 168, 83, 0.3)",
                      }}
                    >
                      {isEstLoading ? "Generating AI Architecture…" : "✦ Generate Project Blueprint"}
                    </button>
                    {estError && (
                      <div style={{ fontSize: "0.78rem", color: "#f87171", background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.3)", padding: "8px 10px", borderRadius: "8px" }}>
                        {estError}
                      </div>
                    )}
                  </form>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.85rem", color: "#e2e8f0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <h4 style={{ margin: 0, color: "#d4a853", fontSize: "1rem", fontFamily: "'Outfit', sans-serif" }}>{estResult.projectTitle}</h4>
                      <button
                        onClick={() => setEstResult(null)}
                        style={{
                          background: "none",
                          border: "1px solid rgba(255, 255, 255, 0.2)",
                          color: "#FFFFFF",
                          fontSize: "0.72rem",
                          padding: "3px 8px",
                          borderRadius: "6px",
                          cursor: "pointer",
                        }}
                      >
                        New Estimate
                      </button>
                    </div>

                    <div>
                      <div style={{ fontSize: "0.75rem", color: "#d4a853", marginBottom: "4px" }}>Recommended Tech Stack:</div>
                      <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                        {estResult.recommendedStack.map((tech, i) => (
                          <span
                            key={i}
                            style={{
                              background: "rgba(212, 168, 83, 0.12)",
                              border: "1px solid rgba(212, 168, 83, 0.3)",
                              color: "#e6c587",
                              padding: "3px 8px",
                              borderRadius: "6px",
                              fontSize: "0.74rem",
                            }}
                          >
                            {tech}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div>
                      <div style={{ fontSize: "0.75rem", color: "#d4a853", marginBottom: "4px" }}>Roadmap &amp; Phases ({estResult.estimatedWeeks}):</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                        {estResult.recommendedPhases.map((phase, idx) => (
                          <div key={idx} style={{ background: "rgba(255, 255, 255, 0.03)", padding: "8px 10px", borderRadius: "8px", border: "1px solid rgba(255, 255, 255, 0.06)" }}>
                            <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 600, fontSize: "0.8rem", color: "#FFFFFF" }}>
                              <span>{phase.phase}</span>
                              <span style={{ color: "#d4a853" }}>{phase.duration}</span>
                            </div>
                            <ul style={{ margin: "4px 0 0 16px", padding: 0, fontSize: "0.74rem", color: "rgba(255, 255, 255, 0.65)" }}>
                              {phase.deliverables.map((d, di) => (
                                <li key={di}>{d}</li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div style={{ background: "rgba(212, 168, 83, 0.06)", padding: "10px", borderRadius: "8px", border: "1px solid rgba(212, 168, 83, 0.2)" }}>
                      <div style={{ fontWeight: 600, color: "#d4a853", fontSize: "0.78rem", marginBottom: "4px" }}>Architecture Summary:</div>
                      <div style={{ fontSize: "0.78rem", lineHeight: 1.5, color: "rgba(255, 255, 255, 0.8)" }}>{estResult.architectureOverview}</div>
                    </div>

                    <a
                      href="#contact"
                      onClick={() => setIsOpen(false)}
                      style={{
                        textAlign: "center",
                        padding: "10px",
                        background: "linear-gradient(135deg, #d4a853 0%, #9e7326 100%)",
                        color: "#0a0a0f",
                        fontWeight: 700,
                        fontSize: "0.85rem",
                        borderRadius: "8px",
                        textDecoration: "none",
                        marginTop: "6px",
                      }}
                    >
                      Book Free Consultation with Dhanush Sai &rarr;
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* ── TAB 3: SITE AUDIT ── */}
            {activeTab === "audit" && (
              <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                {!auditResult ? (
                  <form onSubmit={handleGenerateAudit} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div style={{ fontSize: "0.82rem", color: "rgba(255, 255, 255, 0.7)", lineHeight: 1.5 }}>
                      Enter your current website or business concept URL for an instant AI audit across UI/UX, SEO, Speed, and Conversions.
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.75rem", color: "#d4a853", marginBottom: "4px" }}>Website URL / Domain *</label>
                      <input
                        type="text"
                        placeholder="https://yourwebsite.com"
                        value={auditUrl}
                        onChange={(e) => setAuditUrl(e.target.value)}
                        required
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          background: "rgba(255, 255, 255, 0.05)",
                          border: "1px solid rgba(255, 255, 255, 0.12)",
                          color: "#FFFFFF",
                          fontSize: "0.85rem",
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.75rem", color: "#d4a853", marginBottom: "4px" }}>Industry</label>
                      <select
                        value={auditIndustry}
                        onChange={(e) => setAuditIndustry(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          background: "rgba(255, 255, 255, 0.05)",
                          border: "1px solid rgba(255, 255, 255, 0.12)",
                          color: "#FFFFFF",
                          fontSize: "0.85rem",
                          colorScheme: "dark",
                        }}
                      >
                        <option value="E-Commerce & Retail">E-Commerce &amp; Retail</option>
                        <option value="SaaS & Cloud Software">SaaS &amp; Cloud Software</option>
                        <option value="Hospitality & Tourism">Hospitality &amp; Tourism</option>
                        <option value="Healthcare & Wellness">Healthcare &amp; Wellness</option>
                        <option value="Real Estate & Construction">Real Estate &amp; Construction</option>
                        <option value="Professional Services & Agency">Professional Services &amp; Agency</option>
                      </select>
                    </div>

                    <div>
                      <label style={{ display: "block", fontSize: "0.75rem", color: "#d4a853", marginBottom: "4px" }}>Primary Growth Goal</label>
                      <select
                        value={auditGoal}
                        onChange={(e) => setAuditGoal(e.target.value)}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          background: "rgba(255, 255, 255, 0.05)",
                          border: "1px solid rgba(255, 255, 255, 0.12)",
                          color: "#FFFFFF",
                          fontSize: "0.85rem",
                          colorScheme: "dark",
                        }}
                      >
                        <option value="Increase Leads & Conversions">Increase Leads &amp; Conversions</option>
                        <option value="Boost Google Search SEO Ranking">Boost Google Search SEO Ranking</option>
                        <option value="Modernize Visual UI/UX & Mobile Speed">Modernize Visual UI/UX &amp; Mobile Speed</option>
                        <option value="Scale E-commerce Checkout Value">Scale E-commerce Checkout Value</option>
                      </select>
                    </div>

                    <button
                      type="submit"
                      disabled={isAuditLoading || !auditUrl.trim()}
                      style={{
                        padding: "12px",
                        borderRadius: "10px",
                        background: "linear-gradient(135deg, #d4a853 0%, #9e7326 100%)",
                        color: "#0a0a0f",
                        border: "none",
                        fontWeight: 700,
                        fontSize: "0.9rem",
                        cursor: "pointer",
                        opacity: isAuditLoading || !auditUrl.trim() ? 0.6 : 1,
                        boxShadow: "0 4px 15px rgba(212, 168, 83, 0.3)",
                      }}
                    >
                      {isAuditLoading ? "Running AI Audit Analysis…" : "✦ Run Instant Site Audit"}
                    </button>
                    {auditError && (
                      <div style={{ fontSize: "0.78rem", color: "#f87171", background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.3)", padding: "8px 10px", borderRadius: "8px" }}>
                        {auditError}
                      </div>
                    )}
                  </form>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "12px", fontSize: "0.85rem", color: "#e2e8f0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <div>
                        <span style={{ fontSize: "0.72rem", color: "#d4a853" }}>Audit for:</span>
                        <h4 style={{ margin: 0, color: "#FFFFFF", fontSize: "0.95rem" }}>{auditResult.url}</h4>
                      </div>
                      <div
                        style={{
                          padding: "4px 10px",
                          borderRadius: "12px",
                          background: "rgba(34, 197, 94, 0.15)",
                          border: "1px solid rgba(34, 197, 94, 0.4)",
                          color: "#4ade80",
                          fontWeight: 700,
                          fontSize: "0.85rem",
                        }}
                      >
                        Score: {auditResult.overallScore}/100
                      </div>
                    </div>

                    <div style={{ background: "rgba(255, 255, 255, 0.04)", padding: "10px", borderRadius: "8px", border: "1px solid rgba(255, 255, 255, 0.08)" }}>
                      <div style={{ fontSize: "0.78rem", lineHeight: 1.5, color: "rgba(255, 255, 255, 0.85)" }}>{auditResult.executiveSummary}</div>
                    </div>

                    <div>
                      <div style={{ fontSize: "0.75rem", color: "#d4a853", marginBottom: "4px", fontWeight: 600 }}>🎨 UI/UX &amp; Design Insights:</div>
                      <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "0.74rem", color: "rgba(255, 255, 255, 0.7)", display: "flex", flexDirection: "column", gap: "3px" }}>
                        {auditResult.uiUxInsights.map((ins, i) => (
                          <li key={i}>{ins}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div style={{ fontSize: "0.75rem", color: "#d4a853", marginBottom: "4px", fontWeight: 600 }}>⚡ SEO &amp; Performance Boosts:</div>
                      <ul style={{ margin: 0, paddingLeft: "16px", fontSize: "0.74rem", color: "rgba(255, 255, 255, 0.7)", display: "flex", flexDirection: "column", gap: "3px" }}>
                        {auditResult.seoAndPerformanceInsights.map((ins, i) => (
                          <li key={i}>{ins}</li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <div style={{ fontSize: "0.75rem", color: "#d4a853", marginBottom: "4px", fontWeight: 600 }}>🚀 ARCUS Execution Roadmap:</div>
                      <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                        {auditResult.arcusActionRoadmap.map((step, i) => (
                          <div key={i} style={{ background: "rgba(212, 168, 83, 0.08)", padding: "6px 10px", borderRadius: "6px", fontSize: "0.74rem", color: "#e6c587" }}>
                            {step}
                          </div>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => setAuditResult(null)}
                      style={{
                        padding: "8px",
                        background: "rgba(255, 255, 255, 0.08)",
                        border: "1px solid rgba(255, 255, 255, 0.15)",
                        color: "#FFFFFF",
                        borderRadius: "8px",
                        fontSize: "0.78rem",
                        cursor: "pointer",
                      }}
                    >
                      Audit Another Website
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
