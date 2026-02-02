export const jinaReader = async (url: string) => {
    const apiKey = process.env.EXPO_PUBLIC_JINA_API_KEY;
    const response = await fetch(`https://r.jina.ai/${url}`, {
        headers: {
            Authorization: `Bearer ${apiKey}`,
        },
    });
    if (!response.ok) {
        throw new Error(`Jina Reader failed: ${response.statusText}`);
    }
    return response.text();
};

export const jinaRerank = async (query: string, documents: string[]) => {
    const apiKey = process.env.JINA_API_KEY || process.env.EXPO_PUBLIC_JINA_API_KEY;
    const response = await fetch("https://api.jina.ai/v1/rerank", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: "jina-reranker-v2-base-multilingual",
            query,
            documents,
            top_n: 3,
        }),
    });
    if (!response.ok) {
        const error = await response.json();
        throw new Error(`Jina Rerank failed: ${JSON.stringify(error)}`);
    }
    return response.json();
};

export const jinaSearch = async (query: string) => {
    const apiKey = process.env.EXPO_PUBLIC_JINA_API_KEY;
    const response = await fetch(`https://s.jina.ai/${encodeURIComponent(query)}`, {
        headers: {
            Authorization: `Bearer ${apiKey}`,
            Accept: "application/json",
        },
    });
    if (!response.ok) {
        const errorText = await response.text();
        console.warn(`[Jina Search] Error ${response.status}:`, errorText);
        throw new Error(`Jina Search failed (${response.status}): ${errorText}`);
    }
    return response.json();
};

export const jinaEmbed = async (texts: string[]): Promise<number[][]> => {
    const apiKey = process.env.EXPO_PUBLIC_JINA_API_KEY;
    if (!apiKey) throw new Error("JINA_API_KEY not set");
    const response = await fetch("https://api.jina.ai/v1/embeddings", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model: "jina-embeddings-v3", task: "text-matching", dimensions: 1024, input: texts }),
    });
    if (!response.ok) throw new Error(`Jina Embed failed: ${response.statusText}`);
    const data = await response.json();
    return data.data.map((item: any) => item.embedding);
};

export const calculateCosineSimilarity = (vecA: number[], vecB: number[]): number => {
    let dotProduct = 0, normA = 0, normB = 0;
    for (let i = 0; i < vecA.length; i++) {
        dotProduct += vecA[i] * vecB[i];
        normA += vecA[i] * vecA[i];
        normB += vecB[i] * vecB[i];
    }
    const den = Math.sqrt(normA) * Math.sqrt(normB);
    return den === 0 ? 0 : dotProduct / den;
};

