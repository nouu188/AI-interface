/**
 * Server-only Azure configuration.
 *
 * Reads and validates every environment variable the chat runtime needs, in one
 * place, and fails fast with an actionable message if any are missing. Importing
 * this from client code will throw at build time (see the runtime guard below),
 * which keeps Azure secrets out of the browser bundle.
 */

import "server-only";

/**
 * Data-plane token scope for Azure OpenAI (Cognitive Services).
 *
 * DESIGN NOTE (from the task spec):
 *  - Azure OpenAI data-plane calls (chat completions) use this scope.
 *  - Foundry *project* calls would instead use `https://ai.azure.com/.default`.
 *  - AZURE_SUBSCRIPTION_ID is a management-plane (ARM) concern and is NOT used
 *    for chat runtime, so it is deliberately not read here.
 */
export const AZURE_OPENAI_SCOPE = "https://cognitiveservices.azure.com/.default";

export interface AzureConfig {
  tenantId: string;
  clientId: string;
  clientSecret: string;
  /** Base URL for the Azure OpenAI resource, normalized to end at `/openai`. */
  baseURL: string;
  /** Azure *deployment* name (not the base model name). */
  deployment: string;
  /** Optional API version override; provider defaults to `preview` if unset. */
  apiVersion?: string;
}

/** Vars that must be present for the chat runtime to authenticate + route. */
const REQUIRED = {
  AZURE_TENANT_ID: "Entra ID tenant (directory) ID",
  AZURE_CLIENT_ID: "Service-principal application (client) ID",
  AZURE_CLIENT_SECRET: "Service-principal client secret",
  AZURE_OPENAI_ENDPOINT: "Azure OpenAI resource endpoint, e.g. https://my-res.openai.azure.com",
  AZURE_OPENAI_DEPLOYMENT: "Azure OpenAI deployment name",
} as const;

/**
 * Normalize the resource endpoint into a base URL the AI SDK provider accepts.
 *
 * The provider resolves requests as `{baseURL}/v1{path}`, so the base must end
 * at the resource's `/openai` segment. We accept either a bare endpoint
 * (`https://res.openai.azure.com`) or one already suffixed with `/openai`.
 */
function normalizeBaseURL(endpoint: string): string {
  const trimmed = endpoint.trim().replace(/\/+$/, "");
  return /\/openai$/i.test(trimmed) ? trimmed : `${trimmed}/openai`;
}

let cached: AzureConfig | null = null;

/**
 * Load + validate config once per server process. Throws a single clear error
 * listing every missing variable rather than failing on the first one.
 */
export function getAzureConfig(): AzureConfig {
  if (cached) return cached;

  const missing = (Object.keys(REQUIRED) as (keyof typeof REQUIRED)[]).filter(
    (key) => !process.env[key]?.trim(),
  );

  if (missing.length > 0) {
    const details = missing.map((k) => `  - ${k}: ${REQUIRED[k]}`).join("\n");
    throw new Error(
      `[azure/config] Missing required environment variable(s):\n${details}\n` +
        `Add them to .env.local (see .env.example). Never commit secrets.`,
    );
  }

  cached = {
    tenantId: process.env.AZURE_TENANT_ID!.trim(),
    clientId: process.env.AZURE_CLIENT_ID!.trim(),
    clientSecret: process.env.AZURE_CLIENT_SECRET!.trim(),
    baseURL: normalizeBaseURL(process.env.AZURE_OPENAI_ENDPOINT!),
    deployment: process.env.AZURE_OPENAI_DEPLOYMENT!.trim(),
    apiVersion: process.env.AZURE_OPENAI_API_VERSION?.trim() || undefined,
  };

  return cached;
}
