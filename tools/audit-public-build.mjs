import { readFile, readdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const publicRoot = path.join(root, "public");
const clientRoot = path.join(root, ".next", "static");

async function filesUnder(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map((entry) => {
    const absolute = path.join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(absolute) : [absolute];
  }));
  return nested.flat();
}

const publicFiles = await filesUnder(publicRoot);
const clientFiles = await filesUnder(clientRoot);
const failures = [];

const forbiddenPublicName = /(?:^|[\\/])(?:audit|handoff|security|threat_model|missing_data|luna_findings)|\.(?:md|csv|env|pem|key|p12|pfx|bak|dump)$/i;
for (const file of publicFiles) {
  const relative = path.relative(publicRoot, file);
  if (forbiddenPublicName.test(relative)) failures.push(`forbidden public asset: ${relative}`);
}

for (const file of clientFiles) {
  if (file.endsWith(".map")) failures.push(`browser source map emitted: ${path.relative(clientRoot, file)}`);
}

const internalMarkers = [
  "NEEDS_REVIEW",
  "MISSING_DATA",
  "HANDOFF_",
  "THREAT_MODEL",
  "DATABASE_URL",
  "BETTER_AUTH_SECRET",
  "AUTH_NOT_CONFIGURED",
  "PAYMENT_PROVIDER_WAYFORPAY",
  "MONO_ACQUIRING_ADAPTER",
  "WEBHOOK_SIGNATURE_ERROR",
  "C:\\Users\\",
  "/admin/catalog",
  "mock/sandbox",
];

const catalog = JSON.parse(await readFile(path.join(root, "src", "data", "verified", "catalog_master_v4.json"), "utf8"));
const products = catalog.products;
const unpublishedSlugs = products.filter((product) => product.status !== "PUBLISHED").map((product) => product.slug);
const textClientFiles = clientFiles.filter((file) => /\.(?:js|css|json|html|txt)$/i.test(file));

for (const file of textClientFiles) {
  const content = await readFile(file, "utf8");
  for (const marker of internalMarkers) {
    if (content.includes(marker)) failures.push(`client bundle contains ${JSON.stringify(marker)} in ${path.relative(clientRoot, file)}`);
  }
  for (const slug of unpublishedSlugs) {
    if (content.includes(slug)) failures.push(`client bundle contains unpublished slug ${slug} in ${path.relative(clientRoot, file)}`);
  }
}

if (failures.length > 0) {
  console.error("Public build audit failed:\n" + failures.map((failure) => `- ${failure}`).join("\n"));
  process.exit(1);
}

console.log(`Public build audit passed (${publicFiles.length} public assets, ${clientFiles.length} client files).`);
