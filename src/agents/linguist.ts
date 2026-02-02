import { getGeminiResponse } from "../services/gemini";
import { getHuggingFaceResponse } from "../services/huggingFaceService";

export const analyzeLinguisticAbsurdity = async (text: string) => {
<<<<<<< HEAD
  const prompt = `Analyze the following text for bias, sensationalism, and linguistic quality.

    Evaluate three factors (0-100 scale, where 100 is bad/biased/sensational):
    1. Sensationalism: Clickbait, urgency ("Do it now!"), ALL CAPS, fear-mongering.
    2. Bias: Political slant, emotional manipulation, hate speech.
    3. Quality Issues: Poor grammar, formatting blocks, "Forwarded as received".

    Text: "${text}"

    CRITICAL: Return ONLY a valid JSON object. No markdown, no explanations.
    {
      "sensationalism_score": number (0-100),
      "bias_score": number (0-100),
      "neutrality_score": number (0-100),
      "emotional_intensity": "low" | "medium" | "high",
      "key_claims": ["claim 1", "claim 2"],
      "patterns_detected": ["pattern 1"]
    }`;

  let responseText: string;

  try {
    try {
      // Tier 1: Use Hugging Face as primary for Linguist (Save Gemini Quota)
      console.log("Linguist: contacting Hugging Face...");
      responseText = await getHuggingFaceResponse(prompt);
    } catch (hfError) {
      console.warn("Linguist: Hugging Face failed, falling back to Gemini API...", hfError);
      responseText = await getGeminiResponse(prompt);
    }

    console.log("Linguist response received.");

    // Robust JSON extraction
    const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
    const firstBrace = cleanJson.indexOf('{');
    const lastBrace = cleanJson.lastIndexOf('}');

    const jsonStr = (firstBrace !== -1 && lastBrace !== -1)
      ? cleanJson.substring(firstBrace, lastBrace + 1)
      : "{}";

=======
  const prompt = `Analyze the following text for linguistic absurdity, emotional manipulation, or common misinformation patterns (especially in an Indian context like WhatsApp forwards). 
  Identify key claims that need verification.
  
  Multilingual Awareness: The text may be in Hindi, English, or any other Indian language. Normalize the context.
  
  Text: "${text}"
  
  Return a JSON object with:
  {
    "absurdity_score": number (0-100 where 100 is highly absurd/manipulative, 0 is formal/neutral),
    "key_claims": string[],
    "emotional_intensity": string (low, medium, high),
    "patterns_detected": string[]
  }`;

  try {
    const responseText = await getGeminiResponse(prompt);
    console.log("Linguist response:", responseText);
    
    // Basic JSON extraction
    const jsonStr = responseText.match(/\{[\s\S]*\}/)?.[0] || "{}";
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced
    const data = JSON.parse(jsonStr);

    // Fallback logic for safety
    const sensation = data.sensationalism_score || 0;
    const bias = data.bias_score || 0;
    const calculatedNeutrality = 100 - Math.round((sensation + bias) / 2);

    return {
<<<<<<< HEAD
      neutrality_score: typeof data.neutrality_score === 'number' ? data.neutrality_score : calculatedNeutrality,
      sensationalism_score: sensation,
      bias_score: bias,
      key_claims: Array.isArray(data.key_claims) ? data.key_claims : [],
=======
      absurdity_score: data.absurdity_score || 50,
      key_claims: data.key_claims || [],
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced
      emotional_intensity: data.emotional_intensity || "medium",
      patterns_detected: data.patterns_detected || []
    };
  } catch (e) {
<<<<<<< HEAD
    console.error("Linguist critical error:", e);
    return {
      neutrality_score: 50,
      sensationalism_score: 0,
      bias_score: 0,
      key_claims: [text.substring(0, 100)],
      emotional_intensity: "medium",
      patterns_detected: ["api_error"]
=======
    console.error("Linguist error:", e);
    return { 
      absurdity_score: 50, 
      key_claims: [text.substring(0, 100)], 
      emotional_intensity: "medium", 
      patterns_detected: ["api_error"] 
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced
    };
  }
};
