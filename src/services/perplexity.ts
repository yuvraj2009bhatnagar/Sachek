/**
 * SACHEK UNIFIED AI SERVICE HUB (v14.3 - Pure Perplexity + Tavily Edition)
 * 
 * CORE PRINCIPLES:
 * 1. AI-FIRST VERIFICATION: Primary analysis, sub-scores, and verdict driven by Perplexity.
 * 2. TAVILY SEARCH INTELLIGENCE: Reliable search data provided for AI context.
 * 3. 4-FACTOR NEURAL MODEL: Evidence, Source, Neutrality, Logic weights.
 * 4. PURE PIPELINE: No fallbacks, no extraneous services for maximum speed.
 */

// ==================== CONFIGURATION & SOURCE TIERING ====================

const BLOCKED_DOMAINS = [
    "facebook.com", "instagram.com", "twitter.com", "x.com",
    "threads.net", "reddit.com", "tiktok.com", "quora.com",
    "pinterest.com", "tumblr.com", "youtube.com", "youtu.be", "wikipedia.org"
];

// ==================== INTERFACES ====================

export interface VerificationResult {
    verdict: "True" | "Fake" | "Misleading" | "Unverified";
    confidence_score: number;
    explanation: string;
    sources: string[];
    evidence_score: number;
    source_score: number;
    neutrality_score: number;
    context_score: number;
    safety_recommendation?: string;
}

export type PerplexityVerificationResult = VerificationResult;

// ==================== UTILITIES ====================

function getNextKey(envKey: string | undefined): string[] {
    if (!envKey) return [];
    return envKey.split(",").map(k => k.trim()).filter(Boolean);
}

function recoverJSON(text: string): any {
    try {
        const match = text.match(/\{[\s\S]*\}/);
        if (!match) return null;
        return JSON.parse(match[0]);
    } catch (e) {
        try {
            const fixed = text.substring(text.indexOf("{"), text.lastIndexOf("}") + 1);
            return JSON.parse(fixed);
        } catch (e2) {
            console.warn("[Sachek] JSON Recovery Failed.");
            return null;
        }
    }
}

// ==================== PERPLEXITY AI SERVICE ====================

async function callPerplexityAI(prompt: string): Promise<string> {
    const apiKey = process.env.PERPLEXITY_API_KEY;
    if (!apiKey) throw new Error("PERPLEXITY_API_KEY not set.");

    try {
        console.log(`[Perplexity] Consulting AI (Sonar)...`);
        const response = await fetch("https://api.perplexity.ai/chat/completions", {
            method: "POST",
            headers: { "Authorization": `Bearer ${apiKey}`, "Content-Type": "application/json" },
            body: JSON.stringify({
                model: "sonar",
                messages: [{ role: "system", content: "You are Sachek 3.0" }, { role: "user", content: prompt }],
                max_tokens: 500
            })
        });
        if (!response.ok) throw new Error(`Perplexity API Error: ${response.status}`);
        const data = await response.json();
        return data.choices[0].message.content;
    } catch (e) {
        console.warn("[Perplexity] API Call Failed:", e);
        throw e;
    }
}

// ==================== TAVILY SERVICE ====================

export const tavilySearch = async (query: string): Promise<any | null> => {
    const keys = getNextKey(process.env.TAVILY_API_KEY);
    if (keys.length === 0) {
        // No fallback key for security/GitHub reasons. Ensure it's in .env.
        return null;
    }

    for (const key of keys) {
        try {
            console.log(`[Tavily] Gathering Evidence for: "${query}"`);
            const response = await fetch("https://api.tavily.com/search", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    api_key: key,
                    query: query,
                    search_depth: "advanced",
                    include_answer: true,
                    include_raw_content: true,
                    max_results: 10,
                    exclude_domains: BLOCKED_DOMAINS
                }),
            });
            if (response.ok) {
                return await response.json();
            }
        } catch (e: any) { console.warn(`[Tavily] Search failed: ${e.message}`); }
    }
    return null;
};

// ==================== DYNAMIC ANALYSIS ENGINE ====================

const TIER_1_DOMAINS = ["pib.gov.in", "bbc.com", "bbc.co.uk", "ndtv.com"];
const TIER_2_DOMAINS = ["reuters.com", "apnews.com", "nytimes.com", "cnn.com", "theguardian.com", "aljazeera.com"];

function calculateSourceTierScore(sources: string[]): { tier: 1 | 2 | 3 | 0; score: number } {
    if (!sources || sources.length === 0) return { tier: 0, score: 0 };

    let highestTier: 1 | 2 | 3 = 3;
    let foundTier1 = false;
    let foundTier2 = false;

    for (const url of sources) {
        const lowerUrl = url.toLowerCase();
        if (TIER_1_DOMAINS.some(d => lowerUrl.includes(d))) {
            foundTier1 = true;
            highestTier = 1;
            break; // Tier 1 found, no need to check further
        }
        if (TIER_2_DOMAINS.some(d => lowerUrl.includes(d))) {
            foundTier2 = true;
            highestTier = 2;
        }
    }

    if (foundTier1) return { tier: 1, score: 92 }; // Tier 1: 90-95%
    if (foundTier2) return { tier: 2, score: 80 }; // Tier 2: 75-85%
    return { tier: 3, score: 50 }; // Other: 50%
}

function calculateKeywordOverlap(claim: string, evidence: string): number {
    const stopWords = new Set(["i", "me", "my", "myself", "we", "our", "ours", "ourselves", "you", "your", "yours", "she", "he", "it", "they", "them", "what", "which", "who", "whom", "this", "that", "these", "those", "am", "is", "are", "was", "were", "be", "been", "being", "have", "has", "had", "having", "do", "does", "did", "doing", "a", "an", "the", "and", "but", "if", "or", "because", "as", "until", "while", "of", "at", "by", "for", "with", "about", "against", "between", "into", "through", "during", "before", "after", "above", "below", "to", "from", "up", "down", "in", "out", "on", "off", "over", "under", "again", "further", "then", "once"]);
    const normalizedClaim = claim.toLowerCase().replace(/coplaint/g, "complaint");
    const claimWords = normalizedClaim.split(/[^\w\u0900-\u097F]+/).filter(w => w.length > 2 && !stopWords.has(w));
    if (claimWords.length === 0) return 0;

    const lowerEvidence = evidence.toLowerCase();
    const matches = claimWords.filter(word => lowerEvidence.includes(word));
    return matches.length / claimWords.length;
}

function checkDirectionalContradiction(claim: string, evidence: string): boolean {
    const increaseWords = ["increase", "rise", "hike", "surge", "grow", "jump", "escalate", "raise", "up"];
    const decreaseWords = ["decrease", "reduce", "drop", "fall", "decline", "cut", "lower", "down", "slash", "dip"];
    const claimLow = claim.toLowerCase();
    const evidenceLow = evidence.toLowerCase();

    const claimHasIncrease = increaseWords.some(w => claimLow.includes(w));
    const claimHasDecrease = decreaseWords.some(w => claimLow.includes(w));
    const evidenceHasIncrease = increaseWords.some(w => evidenceLow.includes(w));
    const evidenceHasDecrease = decreaseWords.some(w => evidenceLow.includes(w));

    if (claimHasIncrease && !claimHasDecrease && evidenceHasDecrease && !evidenceHasIncrease) return true;
    if (claimHasDecrease && !claimHasIncrease && evidenceHasIncrease && !evidenceHasDecrease) return true;
    return false;
}

function checkCategoricalContradiction(claim: string, evidence: string): { contradictory: boolean; conflicting_word: string } {
    const criticalKeywords = ["lockdown", "arrest", "ban", "death", "killed", "war", "explosion", "scam", "leak", "hacked"];
    const negativeModifiers = ["no ", "not ", "none ", "never ", "absence of ", "falsely ", "denied ", "refuted "];

    const claimLow = claim.toLowerCase();
    const evidenceLow = evidence.toLowerCase();

    for (const word of criticalKeywords) {
        if (claimLow.includes(word)) {
            // Check if evidence mentions the word but with a negative modifier
            for (const modifier of negativeModifiers) {
                if (evidenceLow.includes(modifier + word)) {
                    return { contradictory: true, conflicting_word: word };
                }
            }
            // Check if evidence says the opposite directly (e.g. "no mention of word")
            if (evidenceLow.includes(`no mention of ${word}`) || evidenceLow.includes(`no ${word} was reported`)) {
                return { contradictory: true, conflicting_word: word };
            }
        }
    }
    return { contradictory: false, conflicting_word: "" };
}

function runDynamicAnalysis(
    claim: string,
    evidence: string,
    sources: string[],
    aiResult: any
): VerificationResult {
    const overlap = calculateKeywordOverlap(claim, evidence);
    const directionalContradiction = checkDirectionalContradiction(claim, evidence);
    const categoricalContradiction = checkCategoricalContradiction(claim, evidence);
    const lowEvidence = (evidence || "").toLowerCase();

    // 1. Calculate Source-Based Score (Score 1)
    const tierInfo = calculateSourceTierScore(sources);
    const sourceBasedScore = tierInfo.score;

    // 2. Calculate AI Feasibility Score (Score 2) - Independent AI analysis
    const aiFeasibilityScore = aiResult?.context_logic ?? aiResult?.evidence_strength ?? Math.round(overlap * 100);

    // 3. Final Truth Score - Weighted merge with strong bias towards sources
    let finalTruthScore = 0;
    if (tierInfo.tier === 1) {
        finalTruthScore = (sourceBasedScore * 0.8) + (aiFeasibilityScore * 0.2);
    } else if (tierInfo.tier === 2) {
        finalTruthScore = (sourceBasedScore * 0.65) + (aiFeasibilityScore * 0.35);
    } else if (tierInfo.tier === 3) {
        finalTruthScore = (sourceBasedScore * 0.5) + (aiFeasibilityScore * 0.5);
    } else {
        // No sources: 100% AI (complete fallback)
        finalTruthScore = aiFeasibilityScore;
    }

    // Round to 1 decimal
    finalTruthScore = parseFloat(finalTruthScore.toFixed(1));

    // Factor sub-scores for UI
    const sourceScore = aiResult?.source_quality ?? sourceBasedScore;
    const neutralityScore = aiResult?.neutrality ?? 85;

    // Use AI-filtered sources if available, otherwise fallback to provided sources
    const finalSources = (aiResult?.supporting_sources && Array.isArray(aiResult.supporting_sources))
        ? aiResult.supporting_sources
        : sources;

    // Layer 1: AI-Driven Kill Switch (Hard Contradictions)
    const aiDetectedFake = aiResult?.is_hard_contradiction === true || aiResult?.verdict === "Fake";
    const manualKillSwitch = directionalContradiction || categoricalContradiction.contradictory || (lowEvidence.includes("fake") && !lowEvidence.includes("not fake"));

    if (aiDetectedFake || manualKillSwitch) {
        let reason = aiResult?.explanation || "[Sachek Intelligence] Contradiction detected.";
        if (categoricalContradiction.contradictory) {
            reason = `[Sachek Intelligence] The claim mentions "${categoricalContradiction.conflicting_word}", but authoritative evidence denies this specifically. Verdict: Fake.`;
        }

        return {
            verdict: "Fake",
            confidence_score: Math.max(finalTruthScore, 92), // High confidence for contradictions
            explanation: reason,
            sources: finalSources,
            evidence_score: aiFeasibilityScore,
            source_score: sourceScore,
            neutrality_score: neutralityScore,
            context_score: aiFeasibilityScore
        };
    }

    const aiVerdict = aiResult?.verdict || (overlap > 0.5 || tierInfo.tier > 0 ? "True" : "Unverified");

    // Categorical "Soft" check for Misleading
    let finalVerdict = aiVerdict === "True" || aiVerdict === "Fake" || aiVerdict === "Misleading" ? aiVerdict : "Unverified";

    // If the claim has a "True" verdict but the AI explanation itself mentions significant missing parts or "no evidence for [X]", downgrade to Misleading
    const lowAIExplanation = (aiResult?.explanation || "").toLowerCase();
    if (finalVerdict === "True" && (lowAIExplanation.includes("no evidence for") || lowAIExplanation.includes("no mention of") || lowAIExplanation.includes("could not verify"))) {
        finalVerdict = "Misleading";
    }

    return {
        verdict: finalVerdict as any,
        confidence_score: finalTruthScore,
        explanation: aiResult?.explanation || `[Sachek Intelligence] Verified via tiered dual-scoring engine.`,
        sources: finalSources,
        evidence_score: aiFeasibilityScore,
        source_score: sourceScore,
        neutrality_score: neutralityScore,
        context_score: aiFeasibilityScore
    };
}

// ==================== PUBLIC API ====================

export const perplexityVerify = async (claim: string): Promise<VerificationResult> => {
    console.log(`\n--- SACHEK STRICT ENGINE (v14.3) ---`);

    try {
        // 1. GATHER DATA
        const intel = await tavilySearch(claim);
        const evidence = intel?.answer || intel?.results?.[0]?.content || "";
        let sources = (intel?.results || []).map((r: any) => r.url).filter(Boolean);
        sources = sources.filter((s: string) => !BLOCKED_DOMAINS.some(b => s.includes(b)));

        if (!evidence || sources.length === 0) {
            return { verdict: "Unverified", confidence_score: 0, explanation: "No authoritative sources found.", sources: [], evidence_score: 0, source_score: 0, neutrality_score: 0, context_score: 0 };
        }

        // 2. CONSULT AI
        const currentDate = new Date().toLocaleDateString();
        const prompt = `You are Sachek 3.0, a RIGOROUS fact-checker. 
        Verify this claim: "${claim}"
        Based ONLY on this evidence: ${evidence}. 

        STRICT VERIFICATION PROTOCOL:
        1. CATEGORICAL CHECK: If claim mentions a specific state (e.g., "lockdown", "arrest", "ban") but evidence says "no [word]" or "could not find [word]", verdict MUST be "Fake".
        2. PARTIAL MATCHES: If the main topic is true (e.g. virus cases exist) but a critical detail is false or unproven (e.g. no lockdown), verdict MUST be "Misleading".
        3. SOURCE INTEGRITY: In "supporting_sources", list ONLY URLs from [${sources.join(", ")}] that directly prove the verdict.
        4. VERDICT SCALE: 
           - "True": Entire claim is proven.
           - "Fake": A major part of the claim is directly contradicted.
           - "Misleading": Most of claim is true, but a key sensational detail is unproven or false.
           - "Unverified": No significant evidence found.

        OUTPUT JSON:
        {
          "verdict": "True|Fake|Misleading|Unverified",
          "explanation": "Concise explanation focusing on the mismatch if any.",
          "is_hard_contradiction": boolean,
          "supporting_sources": ["url"],
          "evidence_strength": 0-100,
          "source_quality": 0-100,
          "neutrality": 0-100,
          "context_logic": 0-100
        }`;

        const pText = await callPerplexityAI(prompt);
        const aiResult = recoverJSON(pText);

        // 3. FINAL ANALYSIS
        return runDynamicAnalysis(claim, evidence, sources, aiResult);

    } catch (error: any) {
        return { verdict: "Unverified", confidence_score: 0, explanation: `Engine Error: ${error.message}`, sources: [], evidence_score: 0, source_score: 0, neutrality_score: 0, context_score: 0 };
    }
};

// Exports for AI Scanning (Sightengine)
export async function detectAIContent(imageUrl: string) {
    try {
        const user = process.env.SIGHTENGINE_API_USER;
        const secret = process.env.SIGHTENGINE_API_SECRET;

        console.log(`[Sightengine] Scanning remote image: ${imageUrl.substring(0, 50)}...`);
        const response = await fetch(
            `https://api.sightengine.com/1.0/check.json?url=${encodeURIComponent(imageUrl)}&models=genai&api_user=${user}&api_secret=${secret}`
        );

        const data = await response.json();
        if (data.status === "failure") throw new Error(data.error.message);

        const aiScore = (data.type?.ai_generated || 0) * 100;
        return {
            isAIGenerated: aiScore > 50,
            aiScore: Math.round(aiScore),
            raw: data
        };
    } catch (e: any) {
        console.error("[Sightengine] Detect Error:", e.message);
        return { isAIGenerated: false, aiScore: 0, error: e.message };
    }
}

export async function detectAIContentFromBase64(base64: string) {
    try {
        const user = process.env.SIGHTENGINE_API_USER;
        const secret = process.env.SIGHTENGINE_API_SECRET;

        // Strip prefix if present
        const pureBase64 = base64.replace(/^data:image\/\w+;base64,/, "");

        console.log(`[Sightengine] Scanning uploaded image (Base64)...`);

        const formData = new FormData();
        formData.append("media", new Blob([Buffer.from(pureBase64, "base64")], { type: "image/jpeg" }));
        formData.append("models", "genai");
        formData.append("api_user", user || "");
        formData.append("api_secret", secret || "");

        const response = await fetch("https://api.sightengine.com/1.0/check.json", {
            method: "POST",
            body: formData
        });

        const data = await response.json();
        if (data.status === "failure") throw new Error(data.error.message);

        const aiScore = (data.type?.ai_generated || 0) * 100;
        return {
            isAIGenerated: aiScore > 50,
            aiScore: Math.round(aiScore),
            raw: data
        };
    } catch (e: any) {
        console.error("[Sightengine] Base64 Detect Error:", e.message);
        return { isAIGenerated: false, aiScore: 0, error: e.message };
    }
}
export async function moderateText(text: string) {
    try {
        const user = process.env.SIGHTENGINE_API_USER;
        const secret = process.env.SIGHTENGINE_API_SECRET;

        console.log(`[Sightengine] Moderating text: ${text.substring(0, 50)}...`);

        const response = await fetch("https://api.sightengine.com/1.0/check-text.json", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: new URLSearchParams({
                text: text,
                lang: "en",
                mode: "rules",
                api_user: user || "",
                api_secret: secret || ""
            })
        });

        const data = await response.json();
        if (data.status === "failure") throw new Error(data.error.message);

        // Map toxic/profanity scores
        const isToxic = (data.profanity?.matches?.length > 0) || (data.link?.matches?.length > 0);

        return {
            safe: !isToxic,
            toxicity_score: data.profanity?.matches?.length > 0 ? 100 : 0,
            profanity: data.profanity?.matches || [],
            links: data.link?.matches || [],
            raw: data
        };
    } catch (e: any) {
        console.error("[Sightengine] Text Moderate Error:", e.message);
        return { safe: true, toxicity_score: 0, error: e.message };
    }
}
export const getClaudeResponse = async (prompt: string) => "";
export const getGPT4Response = async (prompt: string) => "";
