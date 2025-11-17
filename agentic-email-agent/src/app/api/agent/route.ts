import { NextResponse } from "next/server";
import { z } from "zod";
import {
  AgentPreferences,
  AgentProfile,
  analyzeInbox,
  buildAgentPlan,
  EmailInput,
} from "@/lib/emailAgent";

const requestSchema = z.object({
  profile: z.object({
    displayName: z.string().min(2),
    role: z.string().min(2),
    company: z.string().min(2),
    signature: z.string().min(2),
    availability: z.string().min(1),
    escalationContact: z.string().min(2),
    tone: z.enum(["formal", "warm", "concise"]),
  }),
  preferences: z.object({
    autoSendImportantReplies: z.boolean(),
    scheduleWindow: z.string().min(2),
    unsubscribeStrategy: z.enum(["link", "email", "both"]),
  }),
  emails: z.array(
    z.object({
      id: z.string(),
      from: z.string(),
      subject: z.string(),
      body: z.string(),
      receivedAt: z.string(),
      headers: z.record(z.string(), z.string()).optional(),
    }),
  ),
});

export async function POST(request: Request) {
  try {
    const payload = await request.json();
    const parsed = requestSchema.safeParse(payload);

    if (!parsed.success) {
      return NextResponse.json(
        {
          error: "Invalid request",
          details: parsed.error.flatten(),
        },
        { status: 400 },
      );
    }

    const { emails, profile, preferences } = parsed.data;

    const insights = analyzeInbox(emails as EmailInput[], profile as AgentProfile, preferences as AgentPreferences);
    const plan = buildAgentPlan(insights, profile as AgentProfile);

    return NextResponse.json({
      insights,
      plan,
    });
  } catch (error) {
    console.error("Agent processing error", error);
    return NextResponse.json(
      {
        error: "Failed to process inbox",
      },
      { status: 500 },
    );
  }
}
