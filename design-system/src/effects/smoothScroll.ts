import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { reducedMotion } from "../lib/pixel";

/** Eased wheel scrolling. Touch, keyboard and reduced motion keep the browser's own behavior. */
export function createSmoothScroll() {
	const lenis = reducedMotion() ? null : new Lenis({ autoRaf: true, lerp: 0.09 });
	return {
		toTop: (immediate = false) => {
			if (lenis) lenis.scrollTo(0, { immediate, force: immediate });
			else window.scrollTo({ top: 0, behavior: "instant" });
		},
		/** Glides to an element on the page, keeping some air above it. */
		to: (el: HTMLElement, offset = -36) => {
			// From the browser's own position: Lenis's copy can be a frame behind.
			const top = el.getBoundingClientRect().top + window.scrollY + offset;
			if (lenis) lenis.scrollTo(top);
			else window.scrollTo({ top, behavior: "instant" });
		},
		destroy: () => lenis?.destroy(),
	};
}
