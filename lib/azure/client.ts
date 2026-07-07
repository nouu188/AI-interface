/**
 * Server-only Azure OpenAI client.
 *
 * Wires Microsoft Entra ID (service-principal / OAuth2 client-credentials) auth
 * into the AI SDK Azure provider. There is NO api-key path here — authentication
 * is a bearer token minted from a `ClientSecretCredential`.
 */

import "server-only";

import { ClientSecretCredential, getBearerTokenProvider } from "@azure/identity";
import { createAzure, type AzureOpenAIProvider } from "@ai-sdk/azure";
import { getAzureConfig, AZURE_OPENAI_SCOPE } from "./config";

// Cache the provider for the lifetime of the server process. `getBearerTokenProvider`
// returns a `() => Promise<string>` that transparently caches + refreshes the token,
// so we avoid a fresh token request on every chat call.
let provider: AzureOpenAIProvider | null = null;

function getProvider(): AzureOpenAIProvider {
  if (provider) return provider;

  const config = getAzureConfig();

  const credential = new ClientSecretCredential(
    config.tenantId,
    config.clientId,
    config.clientSecret,
  );

  // Entra ID token provider — passed to the AI SDK via `tokenProvider` (used
  // INSTEAD of `apiKey`). Confirmed option name from @ai-sdk/azure's types:
  // `tokenProvider?: () => Promise<string>`, invoked per request.
  const tokenProvider = getBearerTokenProvider(credential, AZURE_OPENAI_SCOPE);

  provider = createAzure({
    baseURL: config.baseURL,
    tokenProvider,
    ...(config.apiVersion ? { apiVersion: config.apiVersion } : {}),
  });

  return provider;
}

/**
 * Return the language model for the configured Azure *deployment*.
 * The model id passed to the provider is the deployment name, not the base model.
 */
export function getChatModel() {
  const { deployment } = getAzureConfig();
  return getProvider()(deployment);
}
