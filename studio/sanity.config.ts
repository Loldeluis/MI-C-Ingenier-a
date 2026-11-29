import { defineConfig } from "sanity";
import { presentationTool } from "sanity/presentation";
import { structureTool } from "sanity/structure";
import { schemaTypes } from "./schema";

const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
if (!projectId) {
  throw new Error("Set SANITY_STUDIO_PROJECT_ID before building the admin studio.");
}

const previewUrl =
  process.env.SANITY_STUDIO_PREVIEW_URL ??
  "https://loldeluis.github.io/MI-C-Ingenier-a/";

export default defineConfig({
  name: "mic-engineering",
  title: "MI&C Ingeniería",
  projectId,
  dataset: process.env.SANITY_STUDIO_DATASET ?? "production",
  basePath: process.env.SANITY_STUDIO_BASE_PATH ?? "/MI-C-Ingenier-a/admin",
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title("Contenido del sitio")
          .items([
            S.listItem()
              .id("siteSettings")
              .title("Página y diseño")
              .child(
                S.document()
                  .schemaType("siteSettings")
                  .documentId("siteSettings"),
              ),
            S.divider(),
            S.documentTypeListItem("service").title("Servicios"),
            S.documentTypeListItem("project").title("Proyectos"),
          ]),
    }),
    presentationTool({
      previewUrl,
      allowOrigins: ["https://loldeluis.github.io", "http://localhost:*"],
    }),
  ],
  schema: {
    types: schemaTypes,
  },
});
