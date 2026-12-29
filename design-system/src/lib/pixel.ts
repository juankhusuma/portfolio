export type Rgb = [number, number, number];

/** Stable pseudo-random number in 0..1 for a cell. */
export const hash = (x: number, y: number, seed = 0) => {
	let h = Math.imul(x + 1, 0x27d4eb2d) ^ Math.imul(y + 1, 0x165667b1) ^ Math.imul(seed + 1, 0x2c1b3c6d);
	h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
	h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
	return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};

/** Reads a hex color token (e.g. "--mark") as text, for effects that draw on a canvas. Empty on the server. */
export const hex = (name: string) =>
	typeof document === "undefined" ? "" : getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Reads a hex color token as RGB. */
export const token = (name: string): Rgb => {
	const n = Number.parseInt(hex(name).slice(1), 16) || 0;
	return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

export const put = (img: ImageData, x: number, y: number, [r, g, b]: Rgb, alpha = 255) => {
	const i = (y * img.width + x) * 4;
	img.data[i] = r;
	img.data[i + 1] = g;
	img.data[i + 2] = b;
	img.data[i + 3] = alpha;
};

export const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Shared threshold for a cell and its 2x, 4x and 8x parents, so neighbors move as blocks. */
export const blockOrder = (x: number, y: number) =>
	hash(x >> 3, y >> 3, 1) * 0.52 + hash(x >> 2, y >> 2, 2) * 0.26 + hash(x >> 1, y >> 1, 3) * 0.14 + hash(x, y, 4) * 0.08;
