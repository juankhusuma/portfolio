import { reducedMotion } from "../lib/pixel";

const SIZES = [12, 9, 9, 6];
/** Seconds for each square to close most of the gap: every one is lazier than the last. */
const LAG = [0.045, 0.085, 0.125, 0.17];

/**
 * Four squares follow the pointer one after another, like a stair. Over a link
 * or button they split up and take its corners. The system cursor stays visible,
 * so aiming never depends on the effect. Mouse only.
 */
export function createPixelCursor() {
	if (reducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
	const root = document.createElement("div");
	root.className = "cursor";
	root.setAttribute("aria-hidden", "true");
	const parts = SIZES.map((size) => {
		const el = document.createElement("i");
		el.style.width = el.style.height = `${size}px`;
		root.append(el);
		return { el, size, x: 0, y: 0 };
	});
	// Beside <body>, not in it: a client-side page swap replaces the body.
	document.documentElement.append(root);

	let x = 0;
	let y = 0;
	let target: Element | null = null;
	let raf = 0;
	let last = 0;
	let seen = false;

	const goal = (i: number) => {
		const { size } = parts[i];
		if (!target?.isConnected) return [x + 15 + i * 12, y + 18 + i * 12];
		const r = target.getBoundingClientRect();
		const out = 9;
		return [i === 0 || i === 3 ? r.left - out : r.right + out - size, i < 2 ? r.top - out : r.bottom + out - size];
	};
	const frame = (now: number) => {
		const dt = Math.min(0.05, last ? (now - last) / 1000 : 0.016);
		last = now;
		let moving = false;
		parts.forEach((part, i) => {
			const [gx, gy] = goal(i);
			const k = 1 - Math.exp(-dt / LAG[i]);
			part.x += (gx - part.x) * k;
			part.y += (gy - part.y) * k;
			if (Math.abs(gx - part.x) + Math.abs(gy - part.y) > 0.2) moving = true;
			part.el.style.transform = `translate3d(${part.x}px, ${part.y}px, 0)`;
		});
		raf = moving ? requestAnimationFrame(frame) : 0;
	};
	const wake = () => {
		if (raf || !seen) return;
		last = 0;
		raf = requestAnimationFrame(frame);
	};
	const read = (under: Element | null) => {
		target = under?.closest("a, button:not(:disabled)") ?? null;
		// On tomato the squares turn to the ink or white that is readable there.
		root.dataset.tone = !target && under?.closest(".mark") ? "field" : under?.closest(".on-mark") ? "mark" : under?.closest(".on-field") ? "field" : "";
	};
	const onMove = (event: PointerEvent) => {
		if (event.pointerType === "touch") return;
		x = event.clientX;
		y = event.clientY;
		if (!seen) {
			seen = true;
			for (const part of parts) [part.x, part.y] = [x, y];
		}
		root.dataset.on = "";
		read(event.target as Element);
		wake();
	};
	// Content moves under a still pointer while scrolling.
	const onScroll = () => {
		if (!seen) return;
		read(document.elementFromPoint(x, y));
		wake();
	};
	const onLeave = () => delete root.dataset.on;

	window.addEventListener("pointermove", onMove, { passive: true });
	window.addEventListener("scroll", onScroll, { passive: true });
	document.documentElement.addEventListener("pointerleave", onLeave);
	return () => {
		cancelAnimationFrame(raf);
		window.removeEventListener("pointermove", onMove);
		window.removeEventListener("scroll", onScroll);
		document.documentElement.removeEventListener("pointerleave", onLeave);
		root.remove();
	};
}
