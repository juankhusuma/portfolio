import { hash, reducedMotion } from "../lib/pixel";

const FONT = '600 200px "Geist Variable"';
const LEVELS = 3;

export interface MarkOptions {
	text: string;
	/** Tallest the mark may get, as a share of the viewport height. */
	maxHeight?: number;
	/** Follow the pointer inside the closest `[data-mark-zone]`. */
	interactive?: boolean;
}

/** Draws the wordmark on a canvas and returns its cleanup. Colors are read when it starts, so restart it on a theme change. */
export function mountMark(canvas: HTMLCanvasElement, { text, maxHeight = 0.6, interactive = true }: MarkOptions) {
	const box = canvas.parentElement;
	const ctx = canvas.getContext("2d");
	if (!box || !ctx) return () => {};
	const still = reducedMotion() || !interactive;
	const mask = document.createElement("canvas");
	const mctx = mask.getContext("2d", { willReadFrequently: true })!;
	let alive = true;
	let raf = 0;
	let last = 0;
	let sums = new Float32Array(0);
	let w = 0;
	let h = 0;
	let coarse = 8;
	let levels = LEVELS;
	// `focus` is the sharp point (0..1); `blur` pushes everything toward coarse during the intro.
	let focus = 1;
	let target = 1;
	let blur = still ? 0 : 1;

	const layout = () => {
		const ratio = Math.min(devicePixelRatio || 1, 2);
		mctx.font = FONT;
		mctx.letterSpacing = "2px";
		const m = mctx.measureText(text);
		const inkW = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
		const inkH = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
		const scale = Math.min(box.clientWidth / inkW, (innerHeight * maxHeight) / inkH);
		const cssW = inkW * scale;
		const cssH = inkH * scale;
		if (cssW < 1 || cssH < 1) return;
		w = mask.width = canvas.width = Math.ceil(cssW * ratio);
		h = mask.height = canvas.height = Math.ceil(cssH * ratio);
		canvas.style.width = `${cssW}px`;
		canvas.style.height = `${cssH}px`;
		mctx.setTransform(scale * ratio, 0, 0, scale * ratio, 0, 0);
		mctx.font = FONT;
		mctx.letterSpacing = "2px";
		mctx.fillStyle = getComputedStyle(canvas).color;
		mctx.fillText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
		mctx.setTransform(1, 0, 0, 1, 0, 0);
		// The coarsest size that still reads as letters; phrases have tighter counters than a name.
		coarse = Math.max(4, Math.round(h / (text.length > 4 ? 18 : 12) / 4) * 4);
		// Summed-area table: ink coverage of any cell in constant time.
		// At logo size the coarsest blocks would swallow whole letters.
		levels = cssH < 60 ? LEVELS - 1 : LEVELS;
		const data = mctx.getImageData(0, 0, w, h).data;
		sums = new Float32Array((w + 1) * (h + 1));
		for (let y = 0; y < h; y++) {
			let row = 0;
			for (let x = 0; x < w; x++) {
				row += data[(y * w + x) * 4 + 3] / 255;
				sums[(y + 1) * (w + 1) + x + 1] = sums[y * (w + 1) + x + 1] + row;
			}
		}
		draw();
	};

	const coverage = (x: number, y: number, size: number) => {
		const x1 = Math.min(w, x + size);
		const y1 = Math.min(h, y + size);
		const s = w + 1;
		return (sums[y1 * s + x1] - sums[y * s + x1] - sums[y1 * s + x] + sums[y * s + x]) / ((x1 - x) * (y1 - y));
	};

	const draw = () => {
		ctx.clearRect(0, 0, w, h);
		ctx.fillStyle = getComputedStyle(canvas).color;
		for (let by = 0; by < h; by += coarse) {
			for (let bx = 0; bx < w; bx += coarse) {
				const distance = Math.abs((bx + coarse / 2) / w - focus);
				const jitter = (hash(bx / coarse, by / coarse) - 0.5) * 0.08;
				const level = Math.max(0, Math.min(levels, Math.floor((distance + jitter - 0.24) / 0.2 + 1 + blur * 5)));
				if (level === 0) {
					const cw = Math.min(coarse, w - bx);
					const ch = Math.min(coarse, h - by);
					ctx.drawImage(mask, bx, by, cw, ch, bx, by, cw, ch);
					continue;
				}
				const size = coarse >> (LEVELS - level);
				for (let y = by; y < Math.min(h, by + coarse); y += size)
					for (let x = bx; x < Math.min(w, bx + coarse); x += size)
						if (coverage(x, y, size) > 0.5) ctx.fillRect(x, y, size, size);
			}
		}
	};

	const frame = (now: number) => {
		raf = 0;
		const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
		last = now;
		focus += (target - focus) * (1 - Math.exp(-dt / 0.12));
		blur = Math.max(0, blur - dt / 1.1);
		draw();
		if (blur > 0 || Math.abs(target - focus) > 0.002) raf = requestAnimationFrame(frame);
	};
	const wake = () => {
		if (raf || still) return;
		last = 0;
		raf = requestAnimationFrame(frame);
	};
	const zone = box.closest("[data-mark-zone]") ?? box;
	const onMove = (event: Event) => {
		const e = event as PointerEvent;
		if (e.pointerType === "touch") return;
		const r = canvas.getBoundingClientRect();
		target = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
		wake();
	};
	const onLeave = () => {
		target = 1;
		wake();
	};

	const observer = new ResizeObserver(layout);
	const visible = new IntersectionObserver(([entry]) => entry.isIntersecting && blur > 0 && wake());
	void document.fonts.load(FONT, text).then(() => {
		if (!alive) return;
		observer.observe(box);
		visible.observe(canvas);
	});
	if (!still) {
		zone.addEventListener("pointermove", onMove);
		zone.addEventListener("pointerleave", onLeave);
	}
	return () => {
		alive = false;
		cancelAnimationFrame(raf);
		observer.disconnect();
		visible.disconnect();
		zone.removeEventListener("pointermove", onMove);
		zone.removeEventListener("pointerleave", onLeave);
	};
}
