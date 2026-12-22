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
    build: {
      // The four fonts a guide is drawn in go inside the stylesheet, which a page waits for before it shows anything.
      // Fetched beside it, they came after the text on a slow phone line, and the page moved as its lines broke anew.
      assetsInlineLimit: (file) => /ibm-plex-(sans|mono)-latin-(300|400|600)-normal\.woff2$/.test(file) || undefined,
      // Tailwind's own list, but for Safari, which it takes from 16.4: an iPad on iPadOS 15 skips a rule for a screen's width as
      // newer ones are written, so it got a phone's page, stretched.
      cssTarget: ["chrome111", "firefox128", "safari15.4", "ios15.4"],
    },
  },
});
