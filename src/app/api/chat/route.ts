import { NextResponse } from "next/server";
import { chatWithResult } from "@/agents/chatbot";

export async function POST(request: Request) {
    try {
        const { question, context, history } = await request.json();

        if (!question || !context) {
            return NextResponse.json({ error: "Missing question or context" }, { status: 400 });
        }

        const response = await chatWithResult(question, context, history || []);
        return NextResponse.json({ response });
    } catch (error: any) {
        console.error("Chat API error:", error);
        return NextResponse.json({ error: error.message || "Chat failed" }, { status: 500 });
    }
}
