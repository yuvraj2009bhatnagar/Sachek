import { GoogleGenerativeAI } from "@google/generative-ai";

// Load keys from .env (supports comma-separated list for rotation)
const getApiKeys = () => {
    const rawKeys = process.env.GEMINI_API_KEY || "";
    return rawKeys.split(",").map(k => k.trim()).filter(k => k.length > 0);
};

const GEMINI_KEYS = getApiKeys();

const modelsToTry = [
    "gemini-1.5-flash",           // Fast, OCR-capable
    "gemini-1.5-flash-8b",        // Even faster
    "gemini-1.5-pro",             // Most capable, fallback
];

export const getGeminiResponse = async (prompt: string | any[]) => {
    let lastError;

    // Try each API Key in rotation
    for (const key of GEMINI_KEYS) {
        if (!key) continue;
        console.log(`[Gemini] Attempting with Key: ...${key.slice(-4)}`);

        const genAI = new GoogleGenerativeAI(key);

        // Try different Models
        for (const modelName of modelsToTry) {
            try {
                const model = genAI.getGenerativeModel({ model: modelName });

                const result = await model.generateContent(prompt);
                const response = await result.response;
                const text = response.text();

                if (text) {
                    console.log(`[Gemini] Success using ${modelName}`);
                    return text;
                }
            } catch (error: any) {
                const errorMsg = error.message || "";

                // If quota error, stop trying models for THIS key and move to NEXT KEY
                if (errorMsg.includes("429") || errorMsg.includes("quota") || errorMsg.includes("limit")) {
                    console.warn(`[Gemini] Quota Exceeded for key ...${key.slice(-4)} on ${modelName}.`);
                    lastError = error;
                    break;
                }

                // If specialized model error (not found), try next model
                if (errorMsg.includes("404") || errorMsg.includes("not found")) {
                    continue;
                }

                console.warn(`[Gemini] ${modelName} failed on current key:`, errorMsg);
                lastError = error;
            }
        }
    }

    const finalError = lastError?.message || "All Gemini keys and models failed.";
    console.error("[Gemini] Critical Failure:", finalError);
    throw new Error(`Gemini AI Failure: ${finalError}`);
};

/**
 * Specifically for Vision/OCR tasks
 */
export const getGeminiVisionResponse = async (prompt: string, base64Data: string, mimeType: string) => {
    console.log(`[Gemini-Vision] Processing image (${mimeType})...`);
    return getGeminiResponse([
        { text: prompt },
        { inlineData: { data: base64Data, mimeType: mimeType } }
    ]);
};
