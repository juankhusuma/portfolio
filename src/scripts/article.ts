import type { createSmoothScroll } from "@ds/effects";

const BLOCK = 12;
const narrow = matchMedia("(max-width: 960px)");

/** Reading progress and the table of contents. Does nothing on pages without an article. */
export function mountArticle(scroll: ReturnType<typeof createSmoothScroll>) {
	const reading = document.querySelector<HTMLElement>(".reading");
	const bar = document.querySelector<HTMLElement>(".progress");
	const toc = document.querySelector<HTMLDetailsElement>(".toc");
	if (!reading || !bar || !toc) return () => {};

	const links = [...toc.querySelectorAll<HTMLAnchorElement>("a")];
	const headings = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1)))!);

	const update = () => {
		const { top, height } = reading.getBoundingClientRect();
		const read = Math.max(0, Math.min(1, -top / Math.max(1, height - innerHeight)));
		bar.style.width = `${Math.round((read * innerWidth) / BLOCK) * BLOCK}px`;
		const current = headings.findLastIndex((h) => h.getBoundingClientRect().top < innerHeight * 0.35);
		links.forEach((a, i) => (i === current ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")));
	};
	// Folded on narrow screens, always open beside the text on wide ones.
	const fold = () => {
		toc.open = !narrow.matches;
	};
	const onClick = (event: MouseEvent) => {
		const i = links.indexOf((event.target as Element).closest("a") as HTMLAnchorElement);
		if (i < 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
		event.preventDefault();
		event.stopPropagation();
		fold();
		history.replaceState(history.state, "", links[i].hash);
		scroll.to(headings[i]);
		headings[i].tabIndex = -1;
		headings[i].focus({ preventScroll: true });
	};

	for (const table of reading.querySelectorAll("table")) {
		const box = document.createElement("div");
		box.className = "table";
		table.replaceWith(box);
		box.append(table);
		if (box.scrollWidth > box.clientWidth) box.tabIndex = 0;
	}

	fold();
	update();
	narrow.addEventListener("change", fold);
	toc.addEventListener("click", onClick);
	addEventListener("scroll", update, { passive: true });
	addEventListener("resize", update);
	return () => {
		narrow.removeEventListener("change", fold);
		removeEventListener("scroll", update);
		removeEventListener("resize", update);
	};
}
