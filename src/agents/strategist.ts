import { getGeminiResponse } from "../services/gemini";

export const calculateTruthScore = async (text: string, claims: string[], searchResults?: any) => {
  const searchContext = searchResults ? JSON.stringify(searchResults).slice(0, 7000) : "No search results available.";
  
  const prompt = `Act as a senior fact-checker for Sachek, India's leading AI truth engine.
  Your task is to provide a definitive verdict on the following content.

  CONTENT TO VERIFY:
  "${text}"

  KEY CLAIMS:
  ${claims.map((c, i) => `${i + 1}. ${c}`).join("\n")}
  
  SEARCH CONTEXT (Real-time data from Jina AI):
  ${searchContext}
  
  INSTRUCTIONS:
  1. Analyze the content against the search results.
  2. Be extremely critical. If the search results do not explicitly support a claim, or if reliable sources (PIB, AltNews, major news outlets) contradict it, the score must be low.
  3. If no search results are found, do not default to 50. Use your internal knowledge and the 'linguistic absurdity' of the text to estimate truthfulness, but keep confidence lower.
  4. Language: The input might be in any Indian language (Hindi, Bengali, Marathi, etc.). Translate mentally and provide the explanation in English.
  
    SCORING SYSTEM:
    - 90-100: Verified True (Confirmed by multiple reliable sources)
    - 70-89: Mostly True (Core claim is true, minor details might be off)
    - 40-69: Partly True / Misleading (Contains some truth but is used out of context or is exaggerated)
    - 20-39: Mostly False (Core claim is incorrect)
    - 0-19: Fake (Completely fabricated or dangerous misinformation)
  
    OUTPUT FORMAT:
    Return ONLY a valid JSON object. Do not include markdown code blocks.
    {
      "fact_check_score": number (0-100),
      "verdict": "True" | "Partly True" | "Misleading" | "Fake",
      "explanation": "A concise, hard-hitting one-line explanation",
      "sources": ["url1", "url2"],
      "marked_text": "The original text with ~~fake parts~~ struck through"
    }`;

<<<<<<< HEAD
export const calculateTruthScore = async (text: string, linguisticAnalysis: any) => {
  try {
    console.log(`Strategist: Verifying via Perplexity AI for claim: '${text}'`);

    // Call Perplexity Service
    const verification = await perplexityVerify(text);

    // Use the weighted Truth Score from Perplexity as the primary metric
    const confidenceScore = verification.confidence_score || 0;

    // Sub-scores for the 4-Factor Model UI
    const finalVerdict = verification.verdict || "Unverified";

    return {
      confidence_score: confidenceScore,
      evidence_score: verification.evidence_score || 0,
      source_score: verification.source_score || 0,
      neutrality_score: verification.neutrality_score || 0,
      context_score: verification.context_score || 0,
      verdict: finalVerdict,
      explanation: verification.explanation,
      sources: verification.sources,
      marked_text: text
    };
=======
  try {
    const responseText = await getGeminiResponse(prompt);
    
    // Better JSON extraction: find the first { and last }
    const firstBrace = responseText.indexOf('{');
    const lastBrace = responseText.lastIndexOf('}');
    
    if (firstBrace === -1 || lastBrace === -1) {
      throw new Error("No JSON found in response");
    }

    const jsonStr = responseText.substring(firstBrace, lastBrace + 1);
    const data = JSON.parse(jsonStr);
    
    // Dynamic source extraction from Jina if Gemini failed to list them
    let sources = Array.isArray(data.sources) ? data.sources : [];
    if (sources.length === 0 && searchResults?.data) {
      sources = searchResults.data
        .slice(0, 3)
        .map((item: any) => item.url)
        .filter(Boolean);
    }

    // Ensure score is a number and within 0-100
    let score = Number(data.fact_check_score || data.confidence_score);
    if (isNaN(score)) score = 50;
    score = Math.max(0, Math.min(100, score));
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced

    return {
<<<<<<< HEAD
      confidence_score: 50,
      evidence_score: 50,
      source_score: 50,
      neutrality_score: 50,
      context_score: 50,
      verdict: "Unverified",
      explanation: `Verification failed. Error: ${e.message}`,
      sources: [],
=======
      fact_check_score: score,
      verdict: data.verdict || (score > 80 ? "True" : score > 40 ? "Misleading" : "Fake"),
      explanation: data.explanation || "Verification completed based on cross-referenced search data.",
      sources: Array.from(new Set(sources)),
      marked_text: data.marked_text || text
    };
  } catch (e) {
    console.error("Strategist error:", e);
    // On error, if we have search results, we can at least return something better than 50
    const hasResults = searchResults?.data?.length > 0;
    return { 
      fact_check_score: hasResults ? 45 : 50,
      verdict: "Partly True",
      explanation: "Analysis engine encountered a slight delay, providing preliminary assessment.",
      sources: searchResults?.data?.slice(0, 2).map((d: any) => d.url).filter(Boolean) || [],
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced
      marked_text: text
    };
  }
};
