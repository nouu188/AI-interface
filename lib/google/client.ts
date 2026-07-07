/**
 * Server-only Google Gemini client (AI SDK provider).
 *
 * A simple api-key provider — used as an alternative to the Azure/Entra path
 * (e.g. while an Azure deployment isn't available). Selection is handled in
 * lib/ai/provider.ts; this module just builds the Gemini model.
 */

import "server-only";

import { createGoogleGenerativeAI } from "@ai-sdk/google";

type GoogleProvider = ReturnType<typeof createGoogleGenerativeAI>;

let provider: GoogleProvider | null = null;

function getProvider(): GoogleProvider {
  if (provider) return provider;

  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "[google/config] Missing GOOGLE_GENERATIVE_AI_API_KEY. Add it to .env.local.",
    );
  }

  provider = createGoogleGenerativeAI({ apiKey });
  return provider;
}

/** Model id defaults to a fast, widely-available Gemini; override via GOOGLE_MODEL. */
export function getGoogleChatModel() {
  const model = process.env.GOOGLE_MODEL?.trim() || "gemini-2.5-flash";
  return getProvider()(model);
}
