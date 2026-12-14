import { NextResponse } from "next/server";
import { generateProjectEstimate, ProjectEstimateInput } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { service, budgetRange, timeline, projectDescription, clientName, clientEmail } = body;

    if (!projectDescription || typeof projectDescription !== "string" || projectDescription.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Please provide a project description." },
        { status: 400 }
      );
    }

    const input: ProjectEstimateInput = {
      service: service || "Custom Web Development",
      budgetRange: budgetRange || "Flexible",
      timeline: timeline || "3-5 Weeks",
      projectDescription: projectDescription.trim(),
      clientName: clientName || "Valued Client",
      clientEmail: clientEmail || undefined,
    };

    const estimate = await generateProjectEstimate(input);

    return NextResponse.json({
      success: true,
      data: estimate,
      poweredBy: "Google AI Studio (Gemini)",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("AI Estimate API Route Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate project estimate." },
      { status: 500 }
    );
  }
}
