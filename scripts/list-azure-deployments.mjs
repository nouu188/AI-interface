// Throwaway helper: list Azure OpenAI deployment names using the service
// principal already in your env. Run with:
//   node --env-file=.env.local scripts/list-azure-deployments.mjs
// (falls back to whatever env file you pass; reuses the chat app's auth path)
import { ClientSecretCredential, getBearerTokenProvider } from "@azure/identity";

const endpoint = (process.env.AZURE_OPENAI_ENDPOINT || "").replace(/\/+$/, "");
const cred = new ClientSecretCredential(
  process.env.AZURE_TENANT_ID,
  process.env.AZURE_CLIENT_ID,
  process.env.AZURE_CLIENT_SECRET,
);
const getToken = getBearerTokenProvider(
  cred,
  "https://cognitiveservices.azure.com/.default",
);

const token = await getToken();
// Try a few api-versions; the data-plane "list deployments" route has existed
// across several of them.
const versions = ["2024-10-21", "2023-05-15", "2023-03-15-preview"];
for (const v of versions) {
  const url = `${endpoint}/openai/deployments?api-version=${v}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    console.error(`api-version ${v} → HTTP ${res.status}`);
    continue;
  }
  const json = await res.json();
  const rows = (json.data || json.value || []).map((d) => ({
    deployment: d.id || d.name,
    model: d.model || d.properties?.model?.name,
  }));
  console.log(`\n✅ Deployments (api-version ${v}):`);
  console.table(rows);
  process.exit(0);
}
console.error("\nCould not list deployments with any api-version above.");
process.exit(1);
