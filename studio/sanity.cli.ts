import { defineCliConfig } from "sanity/cli";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;

if (!projectId) {
  throw new Error("Set SANITY_STUDIO_PROJECT_ID before running Sanity CLI commands.");
}

export default defineCliConfig({
  api: {
    projectId,
    dataset: process.env.SANITY_STUDIO_DATASET ?? "production",
  },
  project: {
    basePath:
      process.env.SANITY_STUDIO_BASEPATH ??
      process.env.SANITY_STUDIO_BASE_PATH ??
      "/MI-C-Ingenier-a/admin",
  },
});
