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
		featured: z.boolean().default(false),
	}),
});

export const collections = { post };
