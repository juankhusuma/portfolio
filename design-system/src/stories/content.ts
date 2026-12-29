// Stories show the real site's data, so a component is always judged with real lengths.
import experiences from "../../../src/collections/experiences.json";
import menu from "../../../src/collections/menu.json";
import skillData from "../../../src/collections/skills.json";
import works from "../../../src/collections/works.json";
import type { ExploreItem, Post, Work } from "../components";

export const name = "juandk";
export const nav = menu.filter((m) => m.url !== "/");
export const social = [
	{ name: "GitHub", url: "https://github.com/juankhusuma" },
	{ name: "LinkedIn", url: "https://linkedin.com/in/juandk89" },
	{ name: "Email", url: "mailto:juan.d.khusuma@gmail.com" },
];
export const skills = skillData as ExploreItem[];
export const workList: Work[] = works;
export const post: Post = { title: "FunML: A Functional Markup Language Case Study", url: "/blog/fml", date: "2024-11-09", read: 7, image: "/assets/projects/fml.jpg" };
export { experiences };
