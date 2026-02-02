import axios from 'axios';

const HF_TOKEN = process.env.HUGGINGFACE_API_KEY || process.env.EXPO_PUBLIC_HUGGINGFACE_API_KEY || "";
const MODEL_URL = "https://router.huggingface.co/v1/chat/completions";
const HUGGINGFACE_MODELS = [
    "Qwen/Qwen2.5-72B-Instruct",
    "Qwen/Qwen2.5-Coder-32B-Instruct",  // Good reasoning alternative
    "meta-llama/Llama-3.2-3B-Instruct",      // Verified working on router
];

export const getHuggingFaceResponse = async (prompt: string) => {
    if (!HF_TOKEN) {
        throw new Error("Hugging Face API Key is missing. Please add EXPO_PUBLIC_HUGGINGFACE_API_KEY to your .env file.");
    }

    try {
        for (const modelId of HUGGINGFACE_MODELS) {
            try {
                console.log(`[HuggingFace] POST ${MODEL_URL}`);
                console.log(`[HuggingFace] Contacting ${modelId} via Chat API...`);

                const response = await fetch(MODEL_URL, {
                    method: "POST",
                    headers: {
                        "Authorization": `Bearer ${HF_TOKEN}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        model: modelId,
                        messages: [
                            { role: "system", content: "You are Sachek, a RIGOROUS fact-checker. \n1. TRUST only established news (Reuters, AP, BBC, NDTV). IGNORE social media.\n2. CHECK DATES: If claim says 'Today' but evidence is old -> FAKE.\n3. NEGATIVE INFERENCE: If Public Figure/Major Event is NOT in reputable news -> FAKE.\n4. UNVERIFIED is ONLY for private/local claims.\n5. If sure, give high confidence." },
                            { role: "user", content: prompt }
                        ],
                        max_tokens: 500,
                        temperature: 0.1,
                    })
                });

                if (!response.ok) {
                    const errorText = await response.text();
                    throw new Error(`HTTP error! status: ${response.status}, body: ${errorText}`);
                }

                const data = await response.json();
                const content = data.choices[0].message.content;
                console.log(`[HuggingFace] ${modelId} Raw Response:`, content);

                if (content) {
                    console.log(`[HuggingFace] ${modelId} responded successfully.`);
                    return content;
                }
            } catch (error: any) {
                console.warn(`[HuggingFace] Model ${modelId} failed:`, error.message);
                continue;
            }
        }
        throw new Error("All Hugging Face models failed.");
    } catch (error: any) {
        console.error(`[HuggingFace] Service Error: ${error.message}`);
        throw new Error(`Hugging Face Error: ${error.message}`);
    }
};
