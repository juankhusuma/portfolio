import { type CollectionEntry, getCollection } from "astro:content";
import type { Post } from "@ds/components";

/** Newest first. */
export const getPosts = async () =>
	(await getCollection("post")).sort((a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf());

/** Diagram and code sources of a deck, which nobody reads as text. Only their tips count. */
const withoutSources = (body: string) =>
	body.replace(/^(?:import .*|export const [\s\S]*?^`;)$/gm, (source) => (source.match(/%% (?:tip|step).*/g) ?? []).join("\n"));

/** At 200 words a minute. Code counts in an article. */
export const readingTime = (post: CollectionEntry<"post">) => {
	const body = post.body ?? "";
	return Math.max(1, Math.round((post.data.format === "deck" ? withoutSources(body) : body).split(/\s+/).length / 200));
};

export const toPost = (post: CollectionEntry<"post">): Post => ({
	title: post.data.title,
	url: `/blog/${post.id}`,
	date: post.data.publishDate.toISOString().slice(0, 10),
	read: readingTime(post),
	image: post.data.img,
});

/** The featured post, or the newest one, leads the first page; the rest are listed. */
export const getListing = async () => {
	const posts = await getPosts();
	const lead = posts.find((p) => p.data.featured) ?? posts[0];
	return { lead, rest: posts.filter((p) => p !== lead) };
};
