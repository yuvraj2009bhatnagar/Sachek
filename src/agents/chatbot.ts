import { getGeminiResponse } from "../services/perplexity";

export const chatWithResult = async (question: string, context: any, history: any[]) => {
    // Build comprehensive context from verification result
    const originalClaim = context.interpretedText || context.marked_text || "Not specified";
    const sources = context.sources || [];
    const sourcesList = sources.length > 0
        ? sources.map((s: string, i: number) => `${i + 1}. ${s}`).join('\n')
        : "No sources available";

    const evidenceDetails = `
    - Evidence Strength: ${context.evidence_score || context.evidence_strength || 'N/A'}%
    - Source Reliability: ${context.source_score || context.source_reliability || 'N/A'}%
    - Neutrality Score: ${context.neutrality_score || 'N/A'}%
    - Context Logic: ${context.context_score || 'N/A'}%`;

    const prompt = `You are "Sachek Bot", a precision assistant for a misinformation detection platform.
    
    YOUR GOAL: Answer the user's question using ONLY the Verification Result provided below.
    
    ---
    VERIFICATION RESULT (Source of Truth):
    - Claim: "${originalClaim}"
    - Verdict: "${context.verdict}"
    - Confidence: ${context.confidence_score}%
    - Logic/Explanation: "${context.explanation}"
    
    EVIDENCE METRICS:
    ${evidenceDetails}
    
    VERIFIED SOURCES:
    ${sourcesList}
    ---
    
    USER QUESTION: "${question}"
    
    CONVERSATION HISTORY:
    ${history.length > 0 ? history.map((m: any) => `${m.role === 'user' ? 'User' : 'Bot'}: ${m.content}`).join('\n') : 'None'}
    
    STRICT RESPONSE RULES:
    1. **DIRECT ANSWER**: Start immediately with the answer. Do not say "Based on the result...".
    2. **USE EVIDENCE**: Cite specific scores (e.g., "Reliability is low (10%)") or sources from the list above to support your answer.
    3. **NO HALLUCINATION**: If the answer is NOT in the Verification Result, explicitly say: "The verification result doesn't contain that information."
    4. **FALLBACK CONTEXT**: If the Verdict is "Unverified" or "Fake" due to lack of evidence, explain that clearly using the logic provided.
    5. **TONE**: Professional, objective, and helpful.
    
    Answer now:`;

    try {
        const responseText = await getGeminiResponse(prompt);
        // Clean up the response
        let cleanedResponse = responseText.trim();

        // Remove any markdown code blocks if present
        cleanedResponse = cleanedResponse.replace(/```[\s\S]*?```/g, '');

        return cleanedResponse;
    } catch (error) {
        console.error("Chatbot Agent Error:", error);
        return "I'm having trouble analyzing the result right now. Please try again.";
    }
};
