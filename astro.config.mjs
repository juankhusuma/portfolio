import path from "node:path";
import { fileURLToPath } from "node:url";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";

const root = path.dirname(fileURLToPath(import.meta.url));

// Vesper draws comments at 58% opacity, 2.6:1 on the code block. Opaque, the same gray is 5.2:1.
const readableComments = {
	name: "readable-comments",
	preprocess(_code, options) {
		options.colorReplacements = { ...options.colorReplacements, "#8b8b8b94": "#8b8b8b" };
	},
};

export default defineConfig({
	site: process.env.PUBLIC_SITE_URL || "https://juandk.com",
	server: { port: 5200 },
	integrations: [react(), mdx(), sitemap()],
	// The article's address on the previous site.
	redirects: { "/posts/fml": "/blog/fml" },
	markdown: { shikiConfig: { theme: "vesper", langAlias: { funml: "jsx" }, transformers: [readableComments] } },
	vite: {
		resolve: {
			alias: { "@": path.join(root, "src"), "@ds": path.join(root, "design-system/src") },
			// The design system has its own node_modules for Storybook; the site must load one React.
			dedupe: ["react", "react-dom"],
		},
	},
});
