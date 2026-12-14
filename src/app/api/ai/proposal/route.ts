import { NextResponse } from "next/server";
import { generateProposalBrief, ProposalInput } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { clientName, companyName, service, projectOverview, targetBudget } = body;

    if (!projectOverview || typeof projectOverview !== "string" || projectOverview.trim().length === 0) {
      return NextResponse.json(
        { success: false, error: "Please provide a project overview." },
        { status: 400 }
      );
    }

    const input: ProposalInput = {
      clientName: clientName || "Valued Client",
      companyName: companyName || undefined,
      service: service || "Custom Web Development",
      projectOverview: projectOverview.trim(),
      targetBudget: targetBudget || undefined,
    };

    const proposalMarkdown = await generateProposalBrief(input);

    return NextResponse.json({
      success: true,
      proposal: proposalMarkdown,
      poweredBy: "Google AI Studio (Gemini)",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("AI Proposal API Route Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate proposal." },
      { status: 500 }
    );
  }
}
