import { type CollectionEntry, getCollection } from "astro:content";
import type { Post } from "@ds/components";

/** Newest first. */
export const getPosts = async () =>
	(await getCollection("post")).sort((a, b) => b.data.publishDate.valueOf() - a.data.publishDate.valueOf());

/** At 200 words a minute, code included. */
export const readingTime = (post: CollectionEntry<"post">) =>
	Math.max(1, Math.round((post.body ?? "").split(/\s+/).length / 200));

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
