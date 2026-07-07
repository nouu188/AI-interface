/**
 * Server-only provider selection.
 *
 * The chat route depends on this, not on a specific vendor — so switching
 * between Azure (Entra ID) and Google (Gemini) is a config change, not a code
 * change. Set `AI_PROVIDER=azure|google`; if unset, we infer a sensible default.
 */

import "server-only";

import { getChatModel as getAzureChatModel } from "@/lib/azure/client";
import { getGoogleChatModel } from "@/lib/google/client";

export type AIProvider = "azure" | "google";

export function getActiveProvider(): AIProvider {
  const explicit = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (explicit === "google" || explicit === "azure") return explicit;

  // No explicit choice: prefer Azure (the project's primary), but fall back to
  // Google when only Google is configured (e.g. no Azure deployment yet).
  if (process.env.GOOGLE_GENERATIVE_AI_API_KEY && !process.env.AZURE_OPENAI_DEPLOYMENT) {
    return "google";
  }
  return "azure";
}

/** The active language model for the chat runtime. */
export function getChatModel() {
  return getActiveProvider() === "google"
    ? getGoogleChatModel()
    : getAzureChatModel();
}

/**
 * Non-sensitive summary of the active provider + model, safe to pass to the
 * client (e.g. for the sidebar). Reads env only — no credentials, no secrets.
 */
export function getActiveModelInfo(): { provider: AIProvider; model: string } {
  const provider = getActiveProvider();
  if (provider === "google") {
    return { provider, model: process.env.GOOGLE_MODEL?.trim() || "gemini-2.5-flash" };
  }
  return {
    provider,
    model: process.env.AZURE_OPENAI_DEPLOYMENT?.trim() || "(no deployment)",
  };
}

export type ModelInfo = ReturnType<typeof getActiveModelInfo>;
