import { NextResponse } from "next/server";
import { generateWebsiteAudit, WebsiteAuditInput } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { url, industry, primaryGoal } = body;

    if (!url || typeof url !== "string" || url.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid website URL or business domain." },
        { status: 400 }
      );
    }

    const input: WebsiteAuditInput = {
      url: url.trim(),
      industry: industry || "Technology & Business",
      primaryGoal: primaryGoal || "Increase Leads & Modernize Brand",
    };

    const audit = await generateWebsiteAudit(input);

    return NextResponse.json({
      success: true,
      data: audit,
      poweredBy: "Google AI Studio (Gemini)",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("AI Audit API Route Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate website audit." },
      { status: 500 }
    );
  }
}
