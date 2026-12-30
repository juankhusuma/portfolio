import { reducedMotion } from "../lib/pixel";
import type { Point } from "./layout";

/** Share of a step spent moving. The rest is time to read. */
const TRAVEL = 0.7;
const STEP_MS = 2400;
const DOCK_BELOW = 640;
const MIN_SCALE = 0.78;
const MAX_SCALE = 1.4;
/** How far behind the packet each trailing square runs. */
const TRAIL = [33, 18, 0];

interface Box { x: number; y: number; w: number; h: number }
interface Link { el: Element; points: Point[]; length: number; live: SVGPathElement; label?: Element; from: string; to: string; focus: Box }

const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
const smooth = (t: number) => t * t * (3 - 2 * t);
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const readBox = (el: Element): Box => {
	const [x, y, w, h] = (el as SVGElement).dataset.box!.split(" ").map(Number);
	return { x, y, w, h };
};
const overlap = (a: Box, b: Box) =>
	Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
const around = (points: Point[]): Box => {
	const xs = points.map((p) => p[0]);
	const ys = points.map((p) => p[1]);
	const [x, y] = [Math.min(...xs), Math.min(...ys)];
	return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
};
const join = (a: Box, b: Box) => around([[a.x, a.y], [a.x + a.w, a.y + a.h], [b.x, b.y], [b.x + b.w, b.y + b.h]]);

function along({ points }: Link, distance: number): Point {
	let left = Math.max(0, distance);
	for (let i = 1; i < points.length; i++) {
		const [ax, ay] = points[i - 1];
		const [bx, by] = points[i];
		const span = Math.hypot(bx - ax, by - ay);
		if (left <= span || i === points.length - 1) {
			const t = span ? Math.min(1, left / span) : 0;
			return [mix(ax, bx, t), mix(ay, by, t)];
		}
		left -= span;
	}
	return points[0];
}

function readScene(svg: SVGSVGElement) {
	const nodes = new Map([...svg.querySelectorAll<SVGElement>("[data-node]")].map((el) => [el.dataset.node!, { el, box: readBox(el) }]));
	const labels = [...svg.querySelectorAll<SVGElement>("[data-label]")];
	const links = [...svg.querySelectorAll<SVGElement>("[data-link]")].map((el): Link => {
		const flat = el.dataset.points!.split(" ").map(Number);
		const points: Point[] = [];
		for (let i = 0; i < flat.length; i += 2) points.push([flat[i], flat[i + 1]]);
		const { from, to } = el.dataset as { from: string; to: string };
		const label = labels.find((l) => l.dataset.label === el.dataset.link);
		let focus = join(around(points), nodes.get(from)!.box);
		focus = join(focus, nodes.get(to)!.box);
		return {
			el, points, label, from, to, focus,
			length: points.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - points[i][0], p[1] - points[i][1]), 0),
			live: el.querySelector<SVGPathElement>(".dg-live")!,
		};
	});
	return {
		svg, nodes, links,
		firstNode: svg.querySelector(".dg-node"),
		width: svg.width.baseVal.value,
		height: svg.height.baseVal.value,
		squares: [...svg.querySelectorAll<SVGElement>(".dg-packet rect")],
		obstacles: [...[...nodes.values()].map((n) => n.box), ...labels.map(readBox)],
	};
}

/**
 * Draws a diagram at any point of its story. `seek(2.5)` is halfway through the
 * third step and `seek(3)` is that step finished, so scroll, a timer or a
 * button can all drive the same thing, in both directions.
 */
export function createDiagramPlayer(root: HTMLElement) {
	const view = root.querySelector<HTMLElement>(".dg-view")!;
	const tip = root.querySelector<HTMLElement>(".dg-tip")!;
	const texts = [...root.querySelectorAll(".dg-steps li")].map((li) => li.textContent ?? "");
	const order = root.dataset.steps!.split(" ").map(Number);
	const scenes = [...root.querySelectorAll<SVGSVGElement>(".dg-scene")].map(readScene);
	const isSequence = root.dataset.kind === "sequence";
	const steps = order.length;

	let scene = scenes[0];
	let width = 0;
	let height = 0;
	let docked = false;
	let value = 0;
	let shown = "";
	let tipBox = { w: 0, h: 0 };
	let side = 0;
	let spot: Point | null = null;

	const camera = (step: number, travel: number) => {
		const W = width;
		const H = height;
		const fit = Math.min(W / scene.width, H / scene.height, MAX_SCALE);
		const scale = Math.max(fit, MIN_SCALE);
		// What does not fit follows the packet instead of shrinking until nobody can read it.
		const link = scene.links[order[Math.max(0, step)]];
		const f = link.focus;
		const packet = along(link, link.length * travel);
		const axis = (size: number, room: number, start: number, span: number, at: number) => {
			if (size * scale <= room + 1) return (room - size * scale) / 2;
			const middle = span * scale > room ? at : start + span / 2;
			return clamp(room / 2 - middle * scale, room - size * scale, 0);
		};
		return { scale, x: axis(scene.width, W, f.x, f.w, packet[0]), y: axis(scene.height, H, f.y, f.h, packet[1]) };
	};

	const fitIn = (x: number, y: number): Point => [
		Math.round(clamp(x, 0, Math.max(0, width - tipBox.w))),
		Math.round(clamp(y, 0, Math.max(0, height - tipBox.h))),
	];
	/** Beside the packet, moving with it: above, below, right or left. */
	const beside = (at: Point): Point[] => {
		const { w, h } = tipBox;
		return [
			fitIn(at[0] - w / 2, at[1] - 27 - h),
			fitIn(at[0] - w / 2, at[1] + 27),
			fitIn(at[0] + 27, at[1] - h / 2),
			fitIn(at[0] - 27 - w, at[1] - h / 2),
		];
	};
	/**
	 * Picks where the tip goes for a whole step. It travels with the packet when
	 * that hides nothing, and otherwise waits in the nearest free spot.
	 */
	const chooseSpot = (link: Link, cam: { scale: number; x: number; y: number }) => {
		const toView = (b: Box): Box => ({ x: b.x * cam.scale + cam.x, y: b.y * cam.scale + cam.y, w: b.w * cam.scale, h: b.h * cam.scale });
		const grow = (b: Box, by: number): Box => ({ x: b.x - by, y: b.y - by, w: b.w + by * 2, h: b.h + by * 2 });
		const boxes = scene.obstacles.map((b) => grow(toView(b), 9));
		const wires = scene.links.flatMap((l) => l.points.slice(1).map((p, i) => grow(toView(around([l.points[i], p])), 6)));
		const path = [0, 0.25, 0.5, 0.75, 1].map((t): Point => {
			const p = along(link, link.length * t);
			return [p[0] * cam.scale + cam.x, p[1] * cam.scale + cam.y];
		});
		const cost = ([x, y]: Point, at: Point) => {
			const box = { x, y, ...tipBox };
			const hidden = boxes.reduce((sum, b) => sum + overlap(box, b), 0) + wires.reduce((sum, b) => sum + overlap(box, b), 0) * 0.4;
			const packet = overlap(box, { x: at[0] - 18, y: at[1] - 18, w: 36, h: 36 }) * 10;
			const away = Math.hypot(at[0] - clamp(at[0], x, x + tipBox.w), at[1] - clamp(at[1], y, y + tipBox.h));
			return hidden + packet + away * 5;
		};
		let best = Number.POSITIVE_INFINITY;
		const offer = (total: number, choose: () => void) => {
			if (total >= best) return;
			best = total;
			choose();
		};
		for (let i = 0; i < 4; i++) offer(path.reduce((sum, at) => sum + cost(beside(at)[i], at), 0), () => { side = i; spot = null; });
		for (let y = 0; y <= height - tipBox.h; y += 18)
			for (let x = 0; x <= width - tipBox.w; x += 18) {
				const place: Point = [x, y];
				offer(path.reduce((sum, at) => sum + cost(place, at), 0), () => { spot = place; });
			}
	};

	const paint = () => {
		if (!width || !height) return;
		const step = Math.ceil(value) - 1;
		const t = step < 0 ? 0 : value - step;
		const travel = smooth(clamp(t / TRAVEL, 0, 1));
		const link = scene.links[order[Math.max(0, step)]];

		const now = camera(step, travel);
		const before = camera(Math.max(0, step - 1), 1);
		const turn = step > 0 ? smooth(clamp(t / 0.3, 0, 1)) : 1;
		const x = mix(before.x, now.x, turn);
		const y = mix(before.y, now.y, turn);
		scene.svg.style.transform = `translate(${x}px, ${y}px) scale(${now.scale})`;

		const active = step < 0 || t < TRAVEL ? link.from : link.to;
		const key = `${scenes.indexOf(scene)} ${step} ${active} ${width} ${height}`;
		if (key !== shown) {
			shown = key;
			for (const [id, { el }] of scene.nodes) el.toggleAttribute("data-active", id === active);
			const passed = new Set(order.slice(0, Math.max(0, step)));
			scene.links.forEach((l, i) => {
				const state = step >= 0 && l === link ? "active" : passed.has(i) ? "passed" : "waiting";
				l.el.setAttribute("data-state", state);
				l.label?.setAttribute("data-state", state);
				if (state !== "active") l.live.setAttribute("stroke-dasharray", "0 2");
				// Lines share trunks, so the ones already told lie above the rest.
				if (state === "passed") scene.svg.insertBefore(l.el, scene.firstNode);
			});
			if (step >= 0) scene.svg.insertBefore(link.el, scene.firstNode);
			root.toggleAttribute("data-moving", step >= 0);
			tip.textContent = step < 0 ? "" : texts[step];
			tipBox = { w: tip.offsetWidth, h: tip.offsetHeight };
			if (step >= 0 && !docked) chooseSpot(link, camera(step, 1));
		}

		if (step < 0) return;
		link.live.setAttribute("stroke-dasharray", `${travel} 2`);
		scene.squares.forEach((square, i) => {
			const [px, py] = along(link, link.length * travel - TRAIL[i] * (1 - clamp((t - TRAVEL) / 0.2, 0, 1)));
			square.setAttribute("transform", `translate(${px} ${py})`);
		});
		if (docked) tip.style.transform = "";
		else {
			const p = along(link, link.length * travel);
			const [tx, ty] = spot ?? beside([p[0] * now.scale + x, p[1] * now.scale + y])[side];
			tip.style.transform = `translate(${tx}px, ${ty}px)`;
		}
	};

	const measure = () => {
		scene = scenes.find((s) => getComputedStyle(s.svg).display !== "none") ?? scenes[0];
		docked = view.clientWidth < DOCK_BELOW;
		root.toggleAttribute("data-docked", docked);
		width = view.clientWidth;
		height = view.clientHeight - (docked ? Number.parseFloat(getComputedStyle(view).paddingBottom) : 0);
		shown = "";
		paint();
	};

	root.setAttribute("data-live", "");
	if (isSequence) root.setAttribute("data-unfold", "");
	const observer = new ResizeObserver(measure);
	observer.observe(view);
	// Tips are measured in Geist, so measure again once it is here.
	void document.fonts.ready.then(measure);
	measure();

	return {
		steps,
		seek: (next: number) => {
			// Scroll lands on whole pixels, so a hair past a finished step still means finished.
			const whole = Math.round(next);
			value = clamp(Math.abs(next - whole) < 0.01 ? whole : next, 0, steps);
			paint();
		},
		destroy: () => {
			observer.disconnect();
			for (const name of ["data-live", "data-unfold", "data-docked", "data-moving"]) root.removeAttribute(name);
			for (const s of scenes) s.svg.style.transform = "";
		},
	};
}

/** A diagram with its own buttons. It plays once when it enters the screen, then waits for the reader. */
export function mountDiagram(root: HTMLElement) {
	const player = createDiagramPlayer(root);
	const still = reducedMotion();
	const play = root.querySelector<HTMLButtonElement>("[data-do=play]");
	let value = 0;
	let raf = 0;
	let last = 0;
	let goal = 0;

	const show = () => {
		const playing = raf !== 0;
		play?.toggleAttribute("data-playing", playing);
		play?.setAttribute("aria-label", playing ? "Pause" : value >= player.steps ? "Play again" : "Play");
	};
	const stop = () => {
		cancelAnimationFrame(raf);
		raf = 0;
		show();
	};
	const frame = (now: number) => {
		value = Math.min(goal, value + (last ? Math.min(50, now - last) : 16) / STEP_MS);
		last = now;
		player.seek(value);
		if (value < goal) raf = requestAnimationFrame(frame);
		else stop();
	};
	const run = (to: number) => {
		cancelAnimationFrame(raf);
		goal = to;
		if (still) {
			value = to;
			player.seek(value);
			return stop();
		}
		last = 0;
		raf = requestAnimationFrame(frame);
		show();
	};
	const onClick = (event: MouseEvent) => {
		const action = (event.target as Element).closest<HTMLElement>("[data-do]")?.dataset.do;
		if (!action) return;
		seenOnce.disconnect();
		if (action === "play") {
			if (raf) return stop();
			if (value >= player.steps) value = 0;
			run(still ? Math.floor(value) + 1 : player.steps);
		} else if (action === "next") {
			run(Math.min(player.steps, Math.floor(value + 0.001) + 1));
		} else {
			value = Math.max(0, Math.ceil(value - 0.001) - 1);
			player.seek(value);
			stop();
		}
	};
	const seenOnce = new IntersectionObserver(
		([entry]) => {
			if (!entry.isIntersecting) return;
			seenOnce.disconnect();
			run(player.steps);
		},
		{ threshold: 0.6 },
	);
	if (!still) seenOnce.observe(root);
	root.addEventListener("click", onClick);
	show();
	return () => {
		stop();
		seenOnce.disconnect();
		root.removeEventListener("click", onClick);
		player.destroy();
	};
}
