import { jinaReader } from "../services/jinaAI";
import { getGeminiVisionResponse, getGeminiResponse } from "../services/gemini";

export const interpret = async (input: string, type: "text" | "link" | "image" | "meme") => {
  if (type === "link") {
    try {
      const content = await jinaReader(input);
      return content.slice(0, 10000); // Limit context
    } catch (e) {
      console.error("Jina Reader failed, using URL as text", e);
      return `Link to verify: ${input}`;
    }
  }

  if (type === "image" || type === "meme") {
    const promptText = `Act as an expert OCR and image analyst for Sachek, specialized in Indian contexts.
    1. Extract ALL text from this image. Support 80+ languages including Hindi, Bengali, Marathi, Telugu, Tamil, Gujarati, Kannada, Malayalam, Punjabi, etc.
    2. Normalize the text: Fix common OCR errors and provide a clean, readable version.
    3. Describe the visual content: Is it a meme, a news template (e.g., ABP News, Zee News), an official government circular, or a social media post (X, Instagram)?
    4. Identify emotional triggers: Does it use fear-mongering, urgent calls to action, or religious/political provocation?
    5. Contextual details: Identify any famous personalities, landmarks, or specific dates mentioned or shown.
    
    Output the result as a cohesive description that can be used for fact-checking.`;
    
    try {
      if (input.startsWith('data:image')) {
        const base64Data = input.split(',')[1];
        const mimeType = input.split(';')[0].split(':')[1];
<<<<<<< HEAD

        console.log("Interpreter: Using Unified Gemini Vision Engine...");
        responseText = await getGeminiVisionResponse(promptText, base64Data, mimeType);
      } else {
        console.log("Interpreter: Using Gemini for Image URL Analysis...");
        // For URLs, we pass the URL as text to Gemini so it can attempt to fetch or analyze context
        responseText = await getGeminiResponse(`${promptText}\n\nImage reference URL: ${input}`);
      }

      // Parse JSON
      const cleanJson = responseText.replace(/```json/g, "").replace(/```/g, "").trim();
      let result: any = null;

      try {
        result = JSON.parse(cleanJson);
      } catch (e) {
        const start = cleanJson.indexOf('{');
        const end = cleanJson.lastIndexOf('}');
        if (start !== -1 && end !== -1) {
          try {
            result = JSON.parse(cleanJson.substring(start, end + 1));
          } catch (e2) {
            console.warn("Fuzzy JSON parse failed in interpreter.");
=======
        
        const response = await getGeminiResponse([
          { text: promptText },
          {
            inlineData: {
              data: base64Data,
              mimeType: mimeType
            }
>>>>>>> 69c522a9a944fa9c2fb3fff8e277f013619dfced
          }
        ]);
        return response;
      } else {
        // If it's a URL or text description
        const response = await getGeminiResponse(`${promptText}\n\nImage reference/context: ${input}`);
        return response;
      }
    } catch (e) {
      console.error("Interpreter image error:", e);
      return "Error interpreting image content.";
    }
  }

  return input; // Return as is for text
};
