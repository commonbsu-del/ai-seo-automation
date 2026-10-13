import fs from "node:fs";
import path from "node:path";

function getAllFiles(dirPath, arrayOfFiles = []) {
  const files = fs.readdirSync(dirPath);
  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      getAllFiles(fullPath, arrayOfFiles);
    } else if (file === "route.ts" || file === "route.js") {
      arrayOfFiles.push(fullPath);
    }
  });
  return arrayOfFiles;
}

const apiDir = path.resolve("src/app/api");
const routeFiles = getAllFiles(apiDir);

console.log(`Found ${routeFiles.length} API route files.\n`);

const results = [];

for (const f of routeFiles) {
  const relPath = path.relative(process.cwd(), f).replace(/\\/g, "/");
  const content = fs.readFileSync(f, "utf-8");

  const methods = [];
  ["GET", "POST", "PATCH", "PUT", "DELETE"].forEach((m) => {
    if (new RegExp(`export\\s+async\\s+function\\s+${m}\\b`).test(content) || new RegExp(`export\\s+function\\s+${m}\\b`).test(content)) {
      methods.push(m);
    }
  });

  const usesRequireSeoClientAccess = content.includes("requireSeoClientAccess");
  const usesGetAccessibleClients = content.includes("getAccessibleClients");
  const usesRequireActiveClient = content.includes("requireActiveClient");
  const usesAuthGetClaims = content.includes("getClaims");
  const usesAuthGetUser = content.includes("getUser");
  const hasInternalSecretCheck = content.includes("INTERNAL_API_SECRET") || content.includes("x-internal-secret") || content.includes("authorization");
  const checksRole = content.includes("role") && (content.includes("viewer") || content.includes("agency_admin") || content.includes("client_admin") || content.includes("canManage"));

  results.push({
    file: relPath,
    methods,
    usesRequireSeoClientAccess,
    usesGetAccessibleClients,
    usesRequireActiveClient,
    usesAuthGetClaims,
    usesAuthGetUser,
    hasInternalSecretCheck,
    checksRole,
    contentSample: content.slice(0, 300),
  });
}

for (const r of results) {
  console.log(`=== ${r.file} [${r.methods.join(", ")}] ===`);
  console.log(`  requireSeoClientAccess: ${r.usesRequireSeoClientAccess}`);
  console.log(`  roleCheck: ${r.checksRole}`);
  console.log(`  internalSecret: ${r.hasInternalSecretCheck}`);
  console.log(`  authChecks: getClaims=${r.usesAuthGetClaims}, getUser=${r.usesAuthGetUser}, getAccessibleClients=${r.usesGetAccessibleClients}`);
}
