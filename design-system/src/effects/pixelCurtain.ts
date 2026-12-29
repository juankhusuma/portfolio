import { blockOrder, hash, put, reducedMotion, token } from "../lib/pixel";

/**
 * Page transition: large blocks cover the page, then break into smaller and
 * smaller ones until the new page is clear. Framework-free, so the same object
 * drives the React prototype and Astro's <ClientRouter />.
 *
 *   await curtain.run("Works", () => swapPage());
 */
export interface CurtainOptions {
	/** Size of one curtain pixel in CSS px. */
	cell?: number;
	coverMs?: number;
	revealMs?: number;
}

const nextFrame = () => new Promise<void>((done) => requestAnimationFrame(() => done()));
const wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

export function createPixelCurtain({ cell = 20, coverMs = 420, revealMs = 640 }: CurtainOptions = {}) {
	let running = false;
	let queued: { label: string; swap: () => void | Promise<void> } | null = null;

	const build = () => {
		const root = document.createElement("div");
		root.className = "px-curtain";
		root.setAttribute("aria-hidden", "true");
		const canvas = document.createElement("canvas");
		canvas.className = "px-canvas";
		const cols = Math.ceil(window.innerWidth / cell);
		const rows = Math.ceil(window.innerHeight / cell);
		canvas.width = cols;
		canvas.height = rows;
		canvas.style.width = `${cols * cell}px`;
		canvas.style.height = `${rows * cell}px`;
		const label = document.createElement("p");
		label.className = "px-curtain-label";
		root.append(canvas, label);
		// Beside <body>, not in it: a client-side page swap replaces the body.
		document.documentElement.append(root);

		const ctx = canvas.getContext("2d")!;
		const field = token("--field");
		const mark = token("--mark");
		const paint = (progress: number, covering: boolean) => {
			const img = ctx.createImageData(cols, rows);
			for (let y = 0; y < rows; y++) {
				for (let x = 0; x < cols; x++) {
					if (covering) {
						// Whole 8x8 blocks land at once, rising from the bottom edge.
						const at = hash(x >> 3, y >> 3, 7) * 0.45 + (1 - (y >> 3) / Math.max(1, rows >> 3)) * 0.45;
						if (progress > at) put(img, x, y, progress - at < 0.1 ? mark : field);
					} else {
						const left = blockOrder(x, y) * 0.86 + 0.06 - progress;
						if (left > 0) put(img, x, y, left < 0.05 ? mark : field);
					}
				}
			}
			ctx.putImageData(img, 0, 0);
		};
		const play = (ms: number, covering: boolean) =>
			new Promise<void>((done) => {
				const start = performance.now();
				const frame = (now: number) => {
					const t = Math.min(1, Math.max(0, (now - start) / ms));
					paint(ease(t), covering);
					if (t < 1) requestAnimationFrame(frame);
					else done();
				};
				requestAnimationFrame(frame);
			});
		return { root, label, play };
	};

	const run = async (label: string, swap: () => void | Promise<void>): Promise<void> => {
		if (running) {
			// A click mid-transition: the latest destination wins.
			queued = { label, swap };
			return;
		}
		if (reducedMotion()) return void (await swap());
		running = true;
		const curtain = build();
		try {
			curtain.label.textContent = label;
			const covered = curtain.play(coverMs, true);
			await wait(coverMs * 0.55);
			curtain.label.dataset.on = "";
			await covered;
			let next: typeof queued = { label, swap };
			while (next) {
				// A newer click may have landed while the curtain was closing.
				next = queued ?? next;
				queued = null;
				curtain.label.textContent = next.label;
				await next.swap();
				await nextFrame();
				curtain.label.dataset.sharp = "";
				await wait(200);
				next = queued;
			}
			delete curtain.label.dataset.on;
			await curtain.play(revealMs, false);
		} finally {
			curtain.root.remove();
			running = false;
			const late = queued as { label: string; swap: () => void | Promise<void> } | null;
			queued = null;
			if (late) void run(late.label, late.swap);
		}
	};

	return { run };
}
