import { blockOrder, reducedMotion } from "../lib/pixel";

const CELL = 9;
const BLOCKS_MS = 900;
const STAGGER_MS = 80;

const backdrop = (el: Element | null): string => {
	for (let node = el; node; node = node.parentElement) {
		const color = getComputedStyle(node).backgroundColor;
		if (color !== "transparent" && color !== "rgba(0, 0, 0, 0)") return color;
	}
	return "#ffffff";
};

/** Uncovers an element block by block, the same move as the page transition. */
const dissolve = (el: HTMLElement) => {
	const canvas = document.createElement("canvas");
	canvas.className = "reveal-cover";
	canvas.setAttribute("aria-hidden", "true");
	const cols = (canvas.width = Math.ceil((el.offsetWidth + 24) / CELL));
	const rows = (canvas.height = Math.ceil((el.offsetHeight + 36) / CELL));
	canvas.style.width = `${cols * CELL}px`;
	canvas.style.height = `${rows * CELL}px`;
	const ctx = canvas.getContext("2d")!;
	ctx.fillStyle = backdrop(el);
	const start = performance.now();
	const frame = (now: number) => {
		const t = Math.min(1, Math.max(0, (now - start) / BLOCKS_MS));
		ctx.clearRect(0, 0, cols, rows);
		for (let y = 0; y < rows; y++)
			for (let x = 0; x < cols; x++) if (blockOrder(x, y) * 0.55 + (x / cols) * 0.45 > t) ctx.fillRect(x, y, 1, 1);
		if (t < 1 && canvas.isConnected) requestAnimationFrame(frame);
		else canvas.remove();
	};
	el.append(canvas);
	frame(start);
};

/**
 * Reveals `[data-reveal]` elements once, as they scroll in. "rise" slides text up
 * from behind its own baseline, "blocks" uncovers a heading. Elements that arrive
 * together go one after another. Nothing is hidden unless this has run.
 */
export function createReveal(root: HTMLElement, delay = 0) {
	if (reducedMotion()) return () => {};
	const items = [...root.querySelectorAll<HTMLElement>("[data-reveal]")];
	for (const el of items) el.dataset.state = "waiting";
	const timers: number[] = [];
	const observer = new IntersectionObserver(
		(entries) => {
			let order = 0;
			for (const { isIntersecting, target } of entries) {
				if (!isIntersecting) continue;
				const el = target as HTMLElement;
				observer.unobserve(el);
				timers.push(
					window.setTimeout(() => {
						el.dataset.state = "in";
						if (el.dataset.reveal === "blocks") dissolve(el);
					}, order++ * STAGGER_MS),
				);
			}
		},
		{ rootMargin: "0px 0px -8% 0px" },
	);
	timers.push(window.setTimeout(() => items.forEach((el) => observer.observe(el)), delay));
	// Keyboard users must never land on something still hidden.
	const onFocus = (event: FocusEvent) => {
		const el = (event.target as Element).closest<HTMLElement>("[data-state=waiting]");
		if (el) el.dataset.state = "in";
	};
	root.addEventListener("focusin", onFocus);
	return () => {
		observer.disconnect();
		timers.forEach(clearTimeout);
		root.removeEventListener("focusin", onFocus);
	};
}
