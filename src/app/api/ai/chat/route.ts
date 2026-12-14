import { NextResponse } from "next/server";
import { generateArcusChat, ChatMessage } from "@/lib/gemini";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { messages, message } = body;

    let chatMessages: ChatMessage[] = [];

    if (Array.isArray(messages) && messages.length > 0) {
      chatMessages = messages;
    } else if (typeof message === "string" && message.trim().length > 0) {
      chatMessages = [{ role: "user", content: message.trim() }];
    } else {
      return NextResponse.json(
        { success: false, error: "Please provide a valid message or messages array." },
        { status: 400 }
      );
    }

    const reply = await generateArcusChat(chatMessages);

    return NextResponse.json({
      success: true,
      reply,
      poweredBy: "Google AI Studio (Gemini)",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("AI Chat API Route Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to generate AI response." },
      { status: 500 }
    );
  }
}
