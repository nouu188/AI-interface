import {
  streamText,
  convertToModelMessages,
  type UIMessage,
} from "ai";
import { getChatModel } from "@/lib/ai/provider";

// Allow long-running streams (seconds). Azure completions can exceed the default
// serverless window, so we raise the ceiling for the streaming response.
export const maxDuration = 60;

// This route hits the network + reads secrets, so it must never be prerendered.
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT =
  "You are Claude, a helpful, thoughtful AI assistant. Write clearly and " +
  "concisely. Use Markdown for structure and fenced code blocks with a language " +
  "tag for any code.";

export async function POST(req: Request) {
  let messages: UIMessage[];
  try {
    const body = (await req.json()) as { messages?: UIMessage[] };
    messages = body.messages ?? [];
  } catch {
    return Response.json(
      { error: "Invalid request body. Expected JSON with a `messages` array." },
      { status: 400 },
    );
  }

  try {
    const result = streamText({
      model: getChatModel(),
      system: SYSTEM_PROMPT,
      messages: await convertToModelMessages(messages),
    });

    // Surface upstream stream errors to the client without leaking internals,
    // and log the full detail server-side for debugging.
    return result.toUIMessageStreamResponse({
      onError: (error) => {
        console.error("[api/chat] stream error:", error);
        return "The assistant ran into a problem while responding. Please try again.";
      },
    });
  } catch (error) {
    // Config/auth failures (missing env, bad credentials, token acquisition)
    // land here. Log detail; return a structured, non-sensitive message.
    console.error("[api/chat] request failed:", error);
    const isConfig =
      error instanceof Error && /\[(azure|google)\/config\]/.test(error.message);
    return Response.json(
      {
        error: isConfig
          ? "Server is not configured for Azure. Check environment variables."
          : "Failed to reach the AI service. Please try again shortly.",
      },
      { status: isConfig ? 500 : 502 },
    );
  }
}
