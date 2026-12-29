import { ResolutionImage } from "../effects/ResolutionImage";
import { Res } from "./Res";

export interface Post { title: string; url: string; date: string; read: number; image: string }

const formatDate = (iso: string) =>
	new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" });

export function PostRow({ post }: { post: Post }) {
	return (
		<a className="post" data-reveal="rise" href={post.url}>
			<time dateTime={post.date}>{formatDate(post.date)}</time>
			<h3><Res>{post.title}</Res></h3>
			<span>{post.read} min read</span>
		</a>
	);
}

export function PostLead({ post }: { post: Post }) {
	return (
		<a className="post-lead" href={post.url}>
			<ResolutionImage src={post.image} alt="" ratio="16 / 9" eager />
			<div data-reveal="rise">
				<h3><Res>{post.title}</Res></h3>
				<p><time dateTime={post.date}>{formatDate(post.date)}</time>, {post.read} min read</p>
			</div>
		</a>
	);
}
