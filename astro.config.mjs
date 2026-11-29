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
        "Welcome to the QuackHost knowledge vault, your go-to resource for all things Minecraft. Whether you're a seasoned server administrator, an avid player, or simply curious about the game, QuackVault has something for everyone.",
      // The whole look: the navbar from quack.host, the guide list, and
      // everything inside a guide. See src/theme.
      plugins: [quackhost()],
      pagination: false,
      head: [
        {
          tag: "script",
          attrs: {
            defer: true,
            src: "https://umami.quack.host/script.js",
            "data-website-id": "17e64893-7ebd-4a76-a5c5-8b0aa2190c6d",
          },
        },
      ],
      // One group for each thing to host, named as on quack.host. A guide
      // is a file in the group's folder; it is listed without being added
      // here. The folder's index.mdx is the page its name leads to. Give a
      // new folder its picture and colour in src/theme/site.ts.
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
          label: "Hytale",
          items: [{ autogenerate: { directory: "hytale" } }],
        },
      ],
    }),
  ],
});
