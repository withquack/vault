import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import quackhost from "./src/theme/index.js";

export default defineConfig({
  site: "https://vault.quack.host",
  integrations: [
    starlight({
      title: "QuackVault",
      favicon: "/favicon.svg",
      description:
        "Step-by-step guides for running a Minecraft, Terraria, Hytale or Valheim server on QuackHost.",
      // The whole look: the navbar from quack.host, the guide list, and
      // everything inside a guide. See src/theme.
      plugins: [quackhost()],
      pagination: false,
      // Long commands wrap instead of scrolling sideways, as on the design site; Copy still copies them whole.
      // A command stands in a plain frame, never a pretend terminal window.
      expressiveCode: { defaultProps: { wrap: true, frame: "code" } },
      // One group for each thing to host, named as on quack.host, and last
      // QuackPlane, for what every server does the same way. A guide is a
      // file in the group's folder; it is listed without being added here.
      // The folder's index.mdx is the page its name leads to. Give a new
      // folder its picture and color in src/theme/site.ts.
      sidebar: [
        {
          label: "Minecraft: Java Edition",
          items: [{ autogenerate: { directory: "minecraft/java-edition" } }],
        },
        {
          label: "Minecraft: Bedrock Edition",
          items: [{ autogenerate: { directory: "minecraft/bedrock-edition" } }],
        },
        {
          label: "Terraria",
          items: [{ autogenerate: { directory: "terraria" } }],
        },
        {
          label: "Hytale",
          items: [{ autogenerate: { directory: "hytale" } }],
        },
        {
          label: "Valheim",
          items: [{ autogenerate: { directory: "valheim" } }],
        },
        {
          label: "QuackPlane",
          items: [{ autogenerate: { directory: "quackplane" } }],
        },
      ],
    }),
  ],
  vite: {
    // The dev server keeps its port, 4322 from package.json, or stops: never
    // the next one, another site's. Every repository's port is in design.md.
    server: { strictPort: true },
  },
});
