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
    basePath: "/MI-C-Ingenier-a",
  },
});
