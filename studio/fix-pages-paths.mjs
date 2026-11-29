import { access, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const outputDirectory = path.resolve("dist");
const basePath = (
  process.env.SANITY_STUDIO_BASE_PATH ?? "/MI-C-Ingenier-a/admin"
).replace(/\/+$/, "");

if (!basePath.startsWith("/") || basePath.startsWith("//")) {
  throw new Error("SANITY_STUDIO_BASE_PATH must be an absolute path.");
}

const indexPath = path.join(outputDirectory, "index.html");
const html = await readFile(indexPath, "utf8");
const pagesHtml = html.replace(
  /((?:href|src)=")\/static\//g,
  `$1${basePath}/static/`,
);

if (/((?:href|src)=")\/static\//.test(pagesHtml)) {
  throw new Error("The Studio HTML still contains root-relative static assets.");
}

const staticReferences = [
  ...pagesHtml.matchAll(/(?:href|src)="([^"]*\/static\/[^"]+)"/g),
].map((match) => match[1]);

for (const reference of staticReferences) {
  const prefix = `${basePath}/`;
  if (!reference.startsWith(prefix)) {
    throw new Error(`Studio asset is outside ${basePath}: ${reference}`);
  }
  await access(path.join(outputDirectory, reference.slice(prefix.length)));
}

await writeFile(indexPath, pagesHtml);
console.log(`Verified ${staticReferences.length} Studio assets under ${basePath}.`);
