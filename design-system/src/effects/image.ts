import { reducedMotion } from "../lib/pixel";

const COLUMNS = [8, 16, 32, 64];
const STEP_MS = 130;

/** Plays the mosaic on a `.res-image` box (an img and a canvas) and returns its cleanup. */
export function mountImage(box: HTMLElement, { replay: replays = true } = {}) {
	const img = box.querySelector("img");
	const canvas = box.querySelector("canvas");
	const ctx = canvas?.getContext("2d");
	if (!img || !canvas || !ctx || reducedMotion()) return () => {};
	let timer = 0;
	let played = false;

	const show = (columns: number) => {
		const rows = Math.max(1, Math.round((columns * box.clientHeight) / box.clientWidth));
		canvas.width = columns;
		canvas.height = rows;
		const scale = Math.max(columns / img.naturalWidth, rows / img.naturalHeight);
		const sw = columns / scale;
		const sh = rows / scale;
		ctx.imageSmoothingQuality = "high";
		ctx.drawImage(img, (img.naturalWidth - sw) / 2, 0, sw, sh, 0, 0, columns, rows);
		canvas.hidden = false;
	};
	const play = (from: number) => {
		clearTimeout(timer);
		if (!img.naturalWidth) return;
		let i = from;
		const step = () => {
			if (i >= COLUMNS.length) {
				canvas.hidden = true;
				return;
			}
			show(COLUMNS[i++]);
			timer = window.setTimeout(step, STEP_MS);
		};
		step();
	};
	const observer = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting || played) return;
			played = true;
			if (img.complete) play(0);
			else img.addEventListener("load", () => play(0), { once: true });
		},
		{ threshold: 0.2 },
	);
	observer.observe(box);
	const trigger = box.closest("a") ?? box;
	const replay = (e: Event) => (e as PointerEvent).pointerType !== "touch" && played && canvas.hidden && play(1);
	if (replays) trigger.addEventListener("pointerenter", replay);
	return () => {
		clearTimeout(timer);
		observer.disconnect();
		trigger.removeEventListener("pointerenter", replay);
	};
}
