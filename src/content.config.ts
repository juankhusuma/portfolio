import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const post = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/writing" }),
	schema: z.object({
		title: z.string(),
		description: z.string(),
		publishDate: z.coerce.date(),
		tags: z.array(z.string()).default([]),
		img: z.string(),
		img_alt: z.string().default(""),
		/** "deck" is a short report with slides in it, instead of a long read with contents. */
		format: z.enum(["article", "deck"]).default("article"),
		featured: z.boolean().default(false),
	}),
});

export const collections = { post };
