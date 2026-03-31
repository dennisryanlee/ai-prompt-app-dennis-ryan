import { InferenceClient } from "@huggingface/inference";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const prompt = body?.prompt?.trim();

    if (!prompt) {
      return Response.json({ error: "Prompt is required." }, { status: 400 });
    }

    if (!process.env.HF_TOKEN) {
      return Response.json(
        {
          error:
            "API configuration is missing. Please set HF_TOKEN in your environment variables (.env.local).",
        },
        { status: 500 }
      );
    }

    const client = new InferenceClient(process.env.HF_TOKEN);

    const response = await client.chatCompletion({
      model: "meta-llama/Llama-3.1-8B-Instruct",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 500,
      temperature: 0.7,
    });

    const responseText =
      response.choices?.[0]?.message?.content || "No response returned.";

    return Response.json({ text: responseText });
  } catch (error: any) {
    console.error("HuggingFace API Error:", error);

    return Response.json(
      {
        error:
          error?.message || "Failed to generate response. Please try again.",
      },
      { status: 500 }
    );
  }
}