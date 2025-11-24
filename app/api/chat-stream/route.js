export const runtime = "nodejs";

import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

export async function POST(request) {
    try {
    if (!process.env.GEMINI_API_KEY) {
      return Response.json(
        { error: "API key not configured" },
        { status: 500 }
      );
    }

    const { message } = await request.json();

    if (!message || !message.trim()) {
      return Response.json(
        { error: "Message is required" },
        { status: 400 }
      );
    }

    // FIX: Use correct model name
    const model = genAI.getGenerativeModel({
        model: "gemini-2.5-flash", // Changed!
    });
    // const result = await model.generateContent(message);

    const streamResult = await model.generateContentStream(message) // for streaming data


    const readable = new ReadableStream({
        async start(controller) {
            try {
                for await (const chunk of streamResult.stream) {
                    console.log("chunk,,,,,,,,,,,",chunk.text())
                    const text = chunk.text()

                    controller.enqueue(new TextEncoder().encode(`data: ${JSON.stringify(text)}\n\n`))
                }

                controller.enqueue(new TextEncoder().encode("data: [Done]\n\n"))
                controller.close()

            } catch (error) {
                controller.error(error)
            }
        }
    })

    return new Response(readable,{
        headers:{
            "Content-Type":"text/event-stream",
            "Cache-Control":"no-chache, no-transform",
            "Connection":"keep-alive"
        }
    })
    
  } catch (error) {
    console.error("Gemini Error:", error);
    
    return Response.json(
      { error: error.message || "Failed to process request" },
      { status: 500 }
    );
  }
}

