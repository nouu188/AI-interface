// Inspect the Azure OpenAI account via ARM (management plane):
// location, existing deployments, and models available to deploy.
//   node --env-file=.env.local scripts/azure-inspect.mjs
import { ClientSecretCredential, getBearerTokenProvider } from "@azure/identity";

const sub = process.env.AZURE_SUBSCRIPTION_ID;
const rg = process.env.AZURE_RESOURCE_GROUP;
const account = "trung-local-openai";
const api = "2024-10-01";

const cred = new ClientSecretCredential(
  process.env.AZURE_TENANT_ID,
  process.env.AZURE_CLIENT_ID,
  process.env.AZURE_CLIENT_SECRET,
);
const token = await getBearerTokenProvider(
  cred,
  "https://management.azure.com/.default",
)();

const arm = async (path) => {
  const res = await fetch(`https://management.azure.com${path}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
};

const base = `/subscriptions/${sub}/resourceGroups/${rg}/providers/Microsoft.CognitiveServices/accounts/${account}`;

const acct = await arm(`${base}?api-version=${api}`);
const location = acct.body?.location;
console.log("account HTTP", acct.status, "| location:", location, "| sku:", acct.body?.sku?.name);

const deps = await arm(`${base}/deployments?api-version=${api}`);
console.log("\nExisting deployments:", (deps.body?.value || []).map((d) => d.name));

if (location) {
  const models = await arm(
    `/subscriptions/${sub}/providers/Microsoft.CognitiveServices/locations/${location}/models?api-version=${api}`,
  );
  const openai = (models.body?.value || [])
    .filter((m) => m.kind === "OpenAI" && m.model?.name)
    .map((m) => ({
      name: m.model.name,
      version: m.model.version,
      skus: (m.model.skus || []).map((s) => s.name).join(","),
    }));
  console.log(`\nDeployable OpenAI models in ${location}: ${openai.length}`);
  console.table(openai.slice(0, 40));
}
