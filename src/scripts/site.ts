// File by file: the effects index also exports React components, which need a React island on the page in dev.
import { mountDeck } from "@ds/deck/deck";
import { mountDiagram } from "@ds/diagram/player";
import { mountImage } from "@ds/effects/image";
import { mountMark } from "@ds/effects/mark";
import { createPixelCursor } from "@ds/effects/pixelCursor";
import { createPixelCurtain } from "@ds/effects/pixelCurtain";
import { createReveal } from "@ds/effects/reveal";
import { createSmoothScroll } from "@ds/effects/smoothScroll";
import type { TransitionBeforePreparationEvent, TransitionBeforeSwapEvent } from "astro:transitions/client";
import { mountArticle } from "./article";
import { mountCounter } from "./counter";

declare global { interface Window { siteReady?: boolean } }

const root = document.documentElement;
const isDark = () => root.classList.contains("dark");
const curtain = createPixelCurtain();
const labels: Record<string, string> = { blog: "Blog", works: "Works", about: "About", "": "Home" };

let cleanups: (() => void)[] = [];
let stopMarks: (() => void)[] = [];

const mountMarks = () => {
	for (const stop of stopMarks) stop();
	stopMarks = [...document.querySelectorAll<HTMLCanvasElement>("canvas[data-mark]")].map((canvas) =>
		mountMark(canvas, {
			text: canvas.dataset.mark!,
			maxHeight: Number(canvas.dataset.markHeight),
			interactive: canvas.dataset.markStill === undefined,
		}),
	);
};

const syncToggles = () => {
	for (const button of document.querySelectorAll("[data-theme-toggle]")) button.setAttribute("aria-checked", String(isDark()));
};

/** Starts everything the current page uses. `delay` holds reveals until the curtain opens. */
const mount = (delay: number) => {
	const main = document.getElementById("main")!;
	const scroll = createSmoothScroll();
	cleanups = [
		createReveal(main, delay),
		...[...document.querySelectorAll<HTMLElement>(".res-image")].map((box) => mountImage(box)),
		mountArticle(scroll),
		...[...document.querySelectorAll<HTMLElement>("[data-funml-counter]")].map(mountCounter),
		...[...document.querySelectorAll<HTMLElement>("[data-deck]")].map((deck) => mountDeck(deck, scroll)),
		...[...document.querySelectorAll<HTMLElement>("[data-diagram][data-controls]")].map(mountDiagram),
		scroll.destroy,
	];
	mountMarks();
	syncToggles();
	delete root.dataset.pending;
};
const unmount = () => {
	for (const stop of [...cleanups, ...stopMarks]) stop();
	cleanups = stopMarks = [];
};

document.addEventListener("click", (event) => {
	if (!(event.target as Element).closest?.("[data-theme-toggle]")) return;
	const dark = root.classList.toggle("dark");
	try { localStorage.setItem("dark_mode", String(dark)); } catch { /* private mode: the choice lasts for this page */ }
	syncToggles();
	mountMarks();
});

document.addEventListener("astro:before-preparation", (event) => {
	const nav = event as TransitionBeforePreparationEvent;
	const load = nav.loader;
	nav.loader = async () => {
		const loading = load();
		loading.catch(() => {});
		const swapped = new Promise<void>((done) => {
			document.addEventListener("astro:after-swap", () => done(), { once: true });
			// A newer click replaced this one, or the browser takes over with a full load.
			nav.signal.addEventListener("abort", () => done(), { once: true });
		});
		await new Promise<void>((covered) => {
			void curtain.run(labels[nav.to.pathname.split("/")[1]] ?? "", async () => {
				covered();
				await loading;
				if (!nav.defaultPrevented) await swapped;
			});
			nav.signal.addEventListener("abort", () => covered(), { once: true });
		});
		await loading;
	};
});

document.addEventListener("astro:before-swap", (event) => {
	unmount();
	(event as TransitionBeforeSwapEvent).newDocument.documentElement.classList.toggle("dark", isDark());
});
document.addEventListener("astro:after-swap", () => mount(480));

window.siteReady = true;
createPixelCursor();
mount(0);
