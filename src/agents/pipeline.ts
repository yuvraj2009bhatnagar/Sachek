import { interpret } from "./interpreter";
import { analyzeLinguisticAbsurdity } from "./linguist";
import { calculateTruthScore } from "./strategist";
<<<<<<< HEAD
import { getContentHash } from "@/lib/hash";

// Simple in-memory cache for hashing/dupes
const verificationCache = new Map<string, any>();

export const verifyContent = async (input: string, type: "text" | "link" | "image" | "meme") => {
  try {
    const contentHash = await getContentHash(input);
    if (verificationCache.has(contentHash)) {
      console.log("Pipeline: Duplicate detected, returning cached result.");
      return verificationCache.get(contentHash);
    }
=======
import { jinaSearch } from "@/services/jinaAI";
import { createHash } from "crypto";

export const verifyContent = async (input: string, type: "text" | "link" | "image" | "meme") => {
  try {
    // 0. Dupe Check: Hash the input
    const hash = createHash("sha256").update(input).digest("hex");
    console.log(`Pipeline: Processing request [Hash: ${hash.slice(0, 8)}]`);
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced

    // 0. Noise Filter: Reject navigation pages / empty inputs
    const noisePatterns = /^(new tab|google|search|home|index|sign in|login|about:blank)$/i;
    const cleanInput = input.trim();

    if (!cleanInput || cleanInput.length < 3 || noisePatterns.test(cleanInput)) {
      return {
        verdict: "Unverified",
        confidence_score: 0,
        explanation: "Please provide specific content, a claim, or a valid link to verify.",
        sources: [],
        error: "Input too short or invalid"
      };
    }

    // 1. Interpreter: Extract text/meaning from input (Image OCR / Link Scrape)
    const interpretedText = await interpret(input, type);

    // 2. Linguist: Identify claims and emotional patterns
    const linguisticAnalysis = await analyzeLinguisticAbsurdity(interpretedText);

    // 3. Search: Build a high-quality search query
    const claims = linguisticAnalysis.key_claims || [];
    let searchQuery = claims.length > 0 
      ? claims.slice(0, 2).join(" ") 
      : interpretedText.slice(0, 150);
    
    searchQuery = searchQuery.replace(/[#@*]/g, "").trim();

<<<<<<< HEAD
    // We skip separate Jina search efficiently - relying on Perplexity internal search (Tavily)
    const finalVerdict = await calculateTruthScore(
      interpretedText,
      linguisticAnalysis
    );
=======
    console.log("Pipeline: Searching for:", searchQuery);
    const searchResults = await jinaSearch(searchQuery);
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced

    // 4. Strategist: Final verdict based on cross-referencing
    const strategistResult = await calculateTruthScore(interpretedText, claims, searchResults);

    // 5. Final Score Calculation (50% Fact-Check + 50% Absurdity)
    // Absurdity score is 0-100 (100 = most absurd). 
    // Truth contribution from linguistics = (100 - absurdity_score)
    const factCheckScore = strategistResult.fact_check_score;
    const linguisticTruthScore = 100 - linguisticAnalysis.absurdity_score;
    
    const finalScore = Math.round((factCheckScore * 0.5) + (linguisticTruthScore * 0.5));

    return {
      hash,
      interpretedText,
      linguisticAnalysis: {
        ...linguisticAnalysis,
        score_contribution: linguisticTruthScore
      },
      fact_check: {
        score_contribution: factCheckScore,
        sources: strategistResult.sources
      },
      confidence_score: finalScore,
      verdict: strategistResult.verdict,
      explanation: strategistResult.explanation,
      marked_text: strategistResult.marked_text,
      sources: strategistResult.sources
    };
  } catch (error) {
    console.error("Pipeline error:", error);
    throw error;
  }
};
