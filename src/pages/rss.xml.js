import rss from "@astrojs/rss";
import { siteConfig } from "@/config/site.js";
import { getPosts } from "@/scripts/posts";

export async function GET(context) {
	const posts = await getPosts();
	return rss({
		title: siteConfig.title,
		description: siteConfig.description,
		site: context.site,
		items: posts.map(({ id, data }) => ({ title: data.title, pubDate: data.publishDate, description: data.description, link: `/blog/${id}/` })),
	});
}
