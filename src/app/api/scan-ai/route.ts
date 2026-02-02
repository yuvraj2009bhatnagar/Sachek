import { NextRequest, NextResponse } from "next/server";
import {
    detectAIContent,
    detectAIContentFromBase64,
    moderateText
} from "@/services/perplexity";
import { verifyContent } from "@/agents/pipeline";

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { image, text, mode, imageUrl, imageBase64 } = body;

        console.log(`[API] Scan-AI Request Mode: ${mode}`);

        // 1. Text Moderation Mode (AI Guard)
        if (mode === "text" && text) {
            console.log("[API] Moderating text content...");
            const modResult = await moderateText(text);
            return NextResponse.json({
                is_ai: !modResult.safe,
                ai_score: modResult.toxicity_score,
                label: modResult.safe ? "SAFE CONTENT" : "TOXIC CONTENT",
                safety_status: modResult.safe ? "SAFE" : "DANGER",
                explanation: modResult.safe ? "No harmful markers detected." : "Potentially harmful or restricted content detected.",
                raw_result: modResult
            });
        }

        // 2. Image Analysis Mode (supports multiple input formats for backward compat)
        const imgInput = image || imageUrl || imageBase64;

        if (!imgInput) {
            return NextResponse.json({ error: "No image provided" }, { status: 400 });
        }

        // Check if we should Verify or Detect AI
        // If text is extracted or context provided, use verification
        // For now, default image to scan/detect if no explicit verification mode

        const result = imgInput.startsWith('data:image')
            ? await detectAIContentFromBase64(imgInput)
            : await detectAIContent(imgInput);

        return NextResponse.json({
            is_ai: result.isAIGenerated,
            ai_score: result.aiScore,
            is_deepfake: false, // placeholder
            deepfake_score: 0,
            safety_status: result.aiScore < 50 ? "SAFE" : "CAUTION",
            label: result.isAIGenerated ? "AI GENERATED" : "HUMAN CREATED",
            raw_result: result
        });
    } catch (error: any) {
        console.error("Scan AI error:", error);
        // CRITICAL: Return JSON, never let it bubble up as HTML 500
        return NextResponse.json({
            error: error.message || "Analysis failed",
            verdict: "Unverified",
            confidence_score: 0,
            explanation: "System error occurred during verification."
        }, { status: 500 });
    }
}
