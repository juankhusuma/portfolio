// Set PUBLIC_SITE_URL in .env to override this for a preview deployment.
const SITE_URL = import.meta.env.PUBLIC_SITE_URL || "https://juandk.com";

const email = "juan.d.khusuma@gmail.com";
const github = "https://github.com/juankhusuma";
const linkedin = "https://linkedin.com/in/juandk89";

export const siteConfig = {
	/** Drawn as the wordmark in the hero and the footer. */
	wordmark: "juandk",
	/** Same as the favicon; the home link in the navigation. */
	sign: "{ j }",
	name: "Juan",
	fullName: "Juan Dharmananda Khusuma",
	role: "Software Engineer",
	location: "Jakarta, Indonesia",
	url: SITE_URL,
	email,
	github,
	resume: "/CV_Juan_Dharmananda_Khusuma.pdf",
	title: "Juan | Software Engineer",
	description: "Passionate full-stack engineer building scalable, high-performance systems with clean architecture.",
	ogImage: "/og-juandk.jpg",
};

export const socialLinks = [
	{ name: "GitHub", url: github },
	{ name: "LinkedIn", url: linkedin },
	{ name: "Email", url: `mailto:${email}` },
	{ name: "RSS", url: "/rss.xml" },
];

export const POSTS_PER_PAGE = 6;

export const education = {
	degree: "Bachelor of Computer Science",
	institution: "University of Indonesia",
	period: "Aug 2022 – Jan 2026",
	gpa: "3.9/4.0",
	thesis:
		"Development of a Web-Based Backend Application for Grammatical Error Correction Dataset Annotation Using Agile Methodology",
};

export const languages = [
	{ name: "Bahasa Indonesia", level: "Native speaker" },
	{ name: "English", level: "IELTS 7.5, CEFR C1" },
];

export const stats = [
	{ value: "100+", name: "Projects Delivered" },
	{ value: "75+", name: "5-Star Reviews" },
	{ value: "5+", name: "Years Experience" },
];
