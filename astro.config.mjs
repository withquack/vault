import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

export default defineConfig({
  site: "https://vault.quack.host",
  integrations: [
    starlight({
      title: "QuackVault",
      favicon: "/favicon.svg",
      description:
        "Welcome to the QuackHost knowledge vault, your go-to resource for all things Minecraft. Whether you're a seasoned server administrator, an avid player, or simply curious about the game, QuackVault has something for everyone.",
      logo: {
        light: "./src/assets/mascot-light-quackvault.webp",
        dark: "./src/assets/mascot-dark-quackvault.webp",
        replacesTitle: true,
      },
      customCss: [
        "@fontsource/ibm-plex-sans/400.css",
        "@fontsource/ibm-plex-sans/600.css",
        "./src/styles/custom.css",
      ],
      social: [
        {
          icon: "github",
          label: "GitHub",
          href: "https://github.com/withquack/vault",
        },
      ],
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
      sidebar: [
        {
          label: "Client Portal",
          items: [{ autogenerate: { directory: "client-portal" } }],
        },
        {
          label: "Minecraft (Bedrock Edition)",
          items: [{ autogenerate: { directory: "minecraft/bedrock-edition" } }],
        },
        {
          label: "Minecraft (Java Edition)",
          items: [{ autogenerate: { directory: "minecraft/java-edition" } }],
        },
      ],
    }),
  ],
});
