// Create an Azure OpenAI deployment via ARM, then poll until provisioned.
//   node --env-file=.env.local scripts/azure-create-deployment.mjs
import { ClientSecretCredential, getBearerTokenProvider } from "@azure/identity";

const sub = process.env.AZURE_SUBSCRIPTION_ID;
const rg = process.env.AZURE_RESOURCE_GROUP;
const account = "trung-local-openai";
const api = "2024-10-01";

const DEPLOYMENT = "gpt-4o-mini";
const MODEL = { format: "OpenAI", name: "gpt-4o-mini", version: "2024-07-18" };
const SKU = { name: "GlobalStandard", capacity: 10 }; // 10 => ~10K TPM, modest for dev

const cred = new ClientSecretCredential(
  process.env.AZURE_TENANT_ID,
  process.env.AZURE_CLIENT_ID,
  process.env.AZURE_CLIENT_SECRET,
);
const token = await getBearerTokenProvider(
  cred,
  "https://management.azure.com/.default",
)();

const base = `/subscriptions/${sub}/resourceGroups/${rg}/providers/Microsoft.CognitiveServices/accounts/${account}`;
const url = `https://management.azure.com${base}/deployments/${DEPLOYMENT}?api-version=${api}`;
const auth = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };

const put = await fetch(url, {
  method: "PUT",
  headers: auth,
  body: JSON.stringify({ sku: SKU, properties: { model: MODEL } }),
});
console.log("PUT", put.status);
const putBody = await put.json().catch(() => ({}));
if (!put.ok) {
  console.error("Create failed:", JSON.stringify(putBody, null, 2));
  process.exit(1);
}

// Poll provisioningState until terminal.
for (let i = 0; i < 30; i++) {
  const res = await fetch(url, { headers: auth });
  const body = await res.json();
  const state = body.properties?.provisioningState;
  console.log(`  [${i}] provisioningState: ${state}`);
  if (state === "Succeeded") {
    console.log(`\n✅ Deployment "${DEPLOYMENT}" ready. Set AZURE_OPENAI_DEPLOYMENT=${DEPLOYMENT}`);
    process.exit(0);
  }
  if (state === "Failed" || state === "Canceled") {
    console.error("Provisioning ended:", state, JSON.stringify(body, null, 2));
    process.exit(1);
  }
  await new Promise((r) => setTimeout(r, 3000));
}
console.error("Timed out waiting for provisioning.");
process.exit(1);
