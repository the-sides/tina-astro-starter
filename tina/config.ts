import { defineConfig } from "tinacms";
import { GlobalConfigCollection } from "./collections/global-config";
import { PageCollection } from "./collections/page";

// The git branch the CMS reads and saves content to. Each host sets one of
// these during its builds; locally it falls back to main.
const branch =
  process.env.GITHUB_BRANCH ||
  process.env.VERCEL_GIT_COMMIT_REF || // Vercel
  process.env.WORKERS_CI_BRANCH || // Cloudflare Workers Builds
  "main";

export default defineConfig({
  branch,

  // Get this from tina.io
  clientId: process.env.PUBLIC_TINA_CLIENT_ID,
  // Get this from tina.io
  token: process.env.TINA_TOKEN,

  build: {
    outputFolder: "admin",
    publicFolder: "public",
  },
  media: {
    tina: {
      mediaRoot: "",
      publicFolder: "public",
    },
  },
  // See docs on content modeling for more info on how to setup new content models: https://tina.io/docs/schema/
  schema: {
    collections: [
      PageCollection,
      GlobalConfigCollection,
    ],
  },
});
