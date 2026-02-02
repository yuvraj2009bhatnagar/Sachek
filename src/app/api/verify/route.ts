import { NextRequest, NextResponse } from "next/server";
import { verifyContent } from "@/agents/pipeline";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { input, type } = body;

    console.log(`[API] Verify Request: ${type} - ${input?.substring(0, 50)}...`);

    if (!input) {
      return NextResponse.json({
        error: "Input required",
        verdict: "Unverified",
        confidence_score: 0,
        explanation: "Please provide text, a link, or an image to verify."
      }, { status: 400 });
    }

    const result = await verifyContent(input, type || "text");

    return NextResponse.json(result);

  } catch (error: any) {
    console.error("Verification API Error:", error);

    // CRITICAL: Always return JSON, never HTML 500
    return NextResponse.json({
      error: error.message || "Internal Server Error",
      verdict: "Unverified",
      confidence_score: 0,
      explanation: `System error: ${error.message}. Please try again later.`,
      evidence_score: 0,
      source_score: 0,
      neutrality_score: 0,
      context_score: 0,
      sources: []
    }, { status: 500 });
  }
}
