import { hash, reducedMotion, token, type Rgb } from "../lib/pixel";

/** Center of the face and its reach, as fractions of the photo's size. */
export interface PortraitFocus {
	x: number;
	y: number;
	/** Distance from the center to where the photo starts to break up, as a fraction of the photo's width. */
	reach: number;
	/** Height of the photo against the area. */
	zoom?: number;
	/** Where the face sits in the area, as fractions of its size. A narrow screen keeps it in the middle. */
	at?: { x: number; y: number };
}

const FPS = 12;
const INTRO = 1.6;
/** Share of the accent in each tone, dark to light. Stops well short of full: text sits on top and has to stay readable. */
const TONES = [0, 0.045, 0.09, 0.14, 0.2, 0.26, 0.32, 0.38];
const NARROW = 960;
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((n) => (n + 0.5) / 16);

const smooth = (t: number) => t * t * (3 - 2 * t);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Smooth noise in 0..1 that drifts with time. */
const noise = (x: number, y: number, t: number) => {
	const ix = Math.floor(x);
	const iy = Math.floor(y);
	const it = Math.floor(t);
	const fx = smooth(x - ix);
	const fy = smooth(y - iy);
	const plane = (seed: number) =>
		lerp(lerp(hash(ix, iy, seed), hash(ix + 1, iy, seed), fx), lerp(hash(ix, iy + 1, seed), hash(ix + 1, iy + 1, seed), fx), fy);
	return lerp(plane(it), plane(it + 1), smooth(t - it));
};

/**
 * Draws a grayscale photo as pixels in the field and mark colors. The face stays whole;
 * around it, slow noise opens and closes clusters of blocks until only the field is left.
 */
export function mountPortrait(canvas: HTMLCanvasElement, img: HTMLImageElement, focus: PortraitFocus) {
	const ctx = canvas.getContext("2d")!;
	const still = reducedMotion();
	const at = focus.at ?? { x: 0.5, y: 0.42 };
	let cell = 5;
	let cols = 0;
	let rows = 0;
	let light = new Float32Array();
	let presence = new Float32Array();
	let frameData: ImageData;
	let palette: Rgb[] = [];
	let time = 0;
	let shown = still ? 1 : 0;
	let paused = false;
	let raf = 0;
	let last = 0;

	const layout = () => {
		const { clientWidth: w, clientHeight: h } = canvas;
		if (!w || !h) return;
		cell = w < 600 ? 4 : 5;
		cols = canvas.width = Math.ceil(w / cell / 2) * 2;
		rows = canvas.height = Math.ceil(h / cell / 2) * 2;
		const scale = (rows * (focus.zoom ?? 1.25)) / img.naturalHeight;
		const dw = img.naturalWidth * scale;
		const dh = img.naturalHeight * scale;
		const left = Math.round(cols * (w > NARROW ? at.x : 0.5) - dw * focus.x);
		const top = Math.round(rows * at.y - dh * focus.y);
		ctx.imageSmoothingQuality = "high";
		ctx.drawImage(img, left, top, dw, dh);
		const { data } = ctx.getImageData(0, 0, cols, rows);
		light = new Float32Array(cols * rows);
		presence = new Float32Array(cols * rows);
		const cx = left + dw * focus.x;
		const cy = top + dh * focus.y;
		const reach = dw * focus.reach;
		for (let y = 0; y < rows; y++) {
			for (let x = 0; x < cols; x++) {
				const i = y * cols + x;
				const d = Math.hypot(x - cx, (y - cy) * (y > cy ? 0.8 : 1)) / reach;
				// The wall dims away from the face, so the face is the brightest part.
				light[i] = Math.pow(data[i * 4] / 255, 0.85) * Math.min(1, Math.max(0.3, 1.6 - d * 0.95));
				// Gone before the photo ends, wherever that is inside the area.
				const edge = Math.min(x - left, left + dw - 1 - x, y - top, top + dh - 1 - y) / (dw * 0.12);
				presence[i] = Math.min(1 + (1.15 - d) * 1.7, edge * 1.4);
			}
		}
		frameData = ctx.createImageData(cols, rows);
		const from = token("--field");
		const to = token("--mark");
		palette = TONES.map((t) => from.map((c, k) => Math.round(lerp(c, to[k], t))) as Rgb);
		draw();
	};

	const draw = () => {
		const { data } = frameData;
		const top = palette.length - 1;
		data.fill(0);
		for (let by = 0; by < rows; by += 2) {
			for (let bx = 0; bx < cols; bx += 2) {
				const block = by * cols + bx;
				const n = noise((bx * cell) / 84, (by * cell) / 84, time * 0.22) * 0.36 + noise((bx * cell) / 30 + 40, (by * cell) / 30, time * 0.3) * 0.38 + hash(bx, by) * 0.26;
				const margin = presence[block] * shown - n;
				if (margin <= 0) continue;
				// Close to a gap the four cells of a block share one tone, so the photo coarsens before it goes.
				const coarse = margin < 0.35;
				const mean = (light[block] + light[block + 1] + light[block + cols] + light[block + cols + 1]) / 4;
				for (let k = 0; k < 4; k++) {
					const x = bx + (k & 1);
					const y = by + (k >> 1);
					const i = y * cols + x;
					const dither = coarse ? BAYER[((by >> 1) & 3) * 4 + ((bx >> 1) & 3)] : BAYER[(y & 3) * 4 + (x & 3)];
					const value = (coarse ? mean : light[i]) * top;
					const color = palette[Math.min(top, Math.floor(value + dither))];
					data[i * 4] = color[0];
					data[i * 4 + 1] = color[1];
					data[i * 4 + 2] = color[2];
					data[i * 4 + 3] = 255;
				}
			}
		}
		ctx.putImageData(frameData, 0, 0);
	};

	const frame = (now: number) => {
		raf = requestAnimationFrame(frame);
		if (now - last < 1000 / FPS) return;
		const dt = Math.min(0.2, (now - last) / 1000);
		last = now;
		time += dt;
		shown = Math.min(1, shown + dt / INTRO);
		draw();
	};
	const sync = () => {
		cancelAnimationFrame(raf);
		if (!still && !paused && cols) raf = requestAnimationFrame(frame);
	};

	const resize = new ResizeObserver(layout);
	const start = () => {
		layout();
		resize.observe(canvas);
		sync();
	};
	if (img.complete && img.naturalWidth) start();
	else img.addEventListener("load", start, { once: true });

	return {
		pause(value: boolean) {
			paused = value;
			if (paused && shown < 1 && cols) {
				shown = 1;
				draw();
			}
			sync();
		},
		stop() {
			cancelAnimationFrame(raf);
			img.removeEventListener("load", start);
			resize.disconnect();
		},
	};
}
