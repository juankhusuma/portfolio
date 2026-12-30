import type { DiagramSource, Shape } from "./mermaid";
import { textWidth } from "./metrics";

export type Point = [x: number, y: number];
export interface SceneNode { id: string; lines: string[]; shape: Shape; x: number; y: number; w: number; h: number }
export interface SceneLink {
	from: string; to: string; points: Point[]; dashed: boolean; head: "arrow" | "cross" | "none";
	label?: { text: string; x: number; y: number; w: number; h: number };
}
export interface Scene { width: number; height: number; nodes: SceneNode[]; links: SceneLink[]; lifelines: { x: number; y1: number; y2: number }[] }

export const TEXT = 18;
export const LABEL = 16;
const PAD = 18;
const LINE = 24;
const LABEL_H = 24;
const snap = (n: number) => Math.round(n / 3) * 3;
const mean = (list: number[]) => list.reduce((a, b) => a + b, 0) / list.length;
const labelWidth = (text: string) => snap(textWidth(text, LABEL) + 14);

function size(label: string, shape: Shape) {
	if (shape === "dot") return { lines: [], w: 24, h: 24 };
	const lines = label.split(/<br\s*\/?>/);
	const text = Math.max(...lines.map((l) => textWidth(l, TEXT)));
	const h = 30 + lines.length * LINE;
	return { lines, w: Math.max(72, snap(text + (shape === "decision" ? 84 : 42))), h: shape === "decision" ? h + 18 : h };
}

/** Moves everything into view and measures the canvas. */
function frame(nodes: SceneNode[], links: SceneLink[], lifelines: Scene["lifelines"] = []): Scene {
	const boxes = [
		...nodes.map((n) => [n.x, n.y, n.x + n.w, n.y + n.h]),
		...links.flatMap((l) => l.points.map(([x, y]) => [x - 9, y - 9, x + 9, y + 9])),
		...links.flatMap(({ label: b }) => (b ? [[b.x, b.y, b.x + b.w, b.y + b.h]] : [])),
		...lifelines.map((l) => [l.x, l.y1, l.x, l.y2]),
	];
	const dx = PAD - Math.min(...boxes.map((b) => b[0]));
	const dy = PAD - Math.min(...boxes.map((b) => b[1]));
	return {
		width: Math.max(...boxes.map((b) => b[2])) + dx + PAD,
		height: Math.max(...boxes.map((b) => b[3])) + dy + PAD,
		nodes: nodes.map((n) => ({ ...n, x: n.x + dx, y: n.y + dy })),
		links: links.map((l) => ({
			...l,
			points: l.points.map(([x, y]): Point => [x + dx, y + dy]),
			label: l.label && { ...l.label, x: l.label.x + dx, y: l.label.y + dy },
		})),
		lifelines: lifelines.map((l) => ({ x: l.x + dx, y1: l.y1 + dy, y2: l.y2 + dy })),
	};
}

function layoutSequence(source: DiagramSource): Scene {
	const sizes = source.nodes.map((n) => size(n.label, "block"));
	const index = new Map(source.nodes.map((n, i) => [n.id, i]));
	const head = Math.max(...sizes.map((s) => s.h));
	const gaps = sizes.slice(1).map((s, i) => (s.w + sizes[i].w) / 2 + 30);
	for (const link of source.links) {
		const [a, b] = [index.get(link.from)!, index.get(link.to)!].sort((x, y) => x - y);
		const need = labelWidth(link.label) + 54;
		if (a === b) {
			if (a < gaps.length) gaps[a] = Math.max(gaps[a], need + 54);
			continue;
		}
		const missing = need - gaps.slice(a, b).reduce((sum, g) => sum + g, 0);
		if (missing > 0) for (let i = a; i < b; i++) gaps[i] += missing / (b - a);
	}
	const xs = [0];
	for (const gap of gaps) xs.push(snap(xs[xs.length - 1] + gap));

	let y = head + 54;
	const links = source.links.map((link): SceneLink => {
		const a = xs[index.get(link.from)!];
		const b = xs[index.get(link.to)!];
		const w = labelWidth(link.label);
		const { from, to, dashed, head: tip } = link;
		if (a === b) {
			const points: Point[] = [[a, y], [a + 48, y], [a + 48, y + 36], [a, y + 36]];
			const label = { text: link.label, x: a + 54, y: y + 6, w, h: LABEL_H };
			y += 96;
			return { from, to, dashed, head: tip, points, label };
		}
		const label = { text: link.label, x: (a + b) / 2 - w / 2, y: y - 33, w, h: LABEL_H };
		const points: Point[] = [[a, y], [b, y]];
		y += 66;
		return { from, to, dashed, head: tip, points, label };
	});
	const nodes = source.nodes.map((n, i): SceneNode => ({ id: n.id, shape: "block", lines: sizes[i].lines, x: xs[i] - sizes[i].w / 2, y: 0, w: sizes[i].w, h: head }));
	return frame(nodes, links, xs.map((x) => ({ x, y1: head, y2: y - 24 })));
}

/** A node, or the place where a long arrow passes through a rank. */
interface Item { id?: string; rank: number; main: number; cross: number; at: number; near: Item[] }

/**
 * Layers the graph along its direction. `main` runs with the arrows and `cross`
 * runs across them, so LR and TD share one path through the code.
 */
function layoutGraph(source: DiagramSource, direction: "LR" | "TD"): Scene {
	const wide = direction === "LR";
	const { nodes, links } = source;
	const sizes = new Map(nodes.map((n) => [n.id, size(n.label, n.shape)]));

	// Arrows that close a loop are left out of the ranks and drawn around the outside.
	const back = new Set<number>();
	const seen = new Map<string, "open" | "done">();
	const visit = (id: string) => {
		seen.set(id, "open");
		links.forEach((l, i) => {
			if (l.from !== id) return;
			if (seen.get(l.to) === "open") back.add(i);
			else if (!seen.has(l.to)) visit(l.to);
		});
		seen.set(id, "done");
	};
	for (const n of nodes) if (!seen.has(n.id)) visit(n.id);

	const rank = new Map(nodes.map((n) => [n.id, 0]));
	for (let pass = 0; pass < nodes.length; pass++)
		links.forEach((l, i) => !back.has(i) && rank.set(l.to, Math.max(rank.get(l.to)!, rank.get(l.from)! + 1)));

	const items = new Map<string, Item>();
	const layers: Item[][] = [];
	const add = (item: Item) => {
		(layers[item.rank] ??= []).push(item);
		return item;
	};
	for (const n of nodes) {
		const { w, h } = sizes.get(n.id)!;
		items.set(n.id, add({ id: n.id, rank: rank.get(n.id)!, main: wide ? w : h, cross: wide ? h : w, at: 0, near: [] }));
	}
	const chains = links.map((l, i) => {
		const chain = [items.get(l.from)!];
		if (back.has(i)) return [...chain, items.get(l.to)!];
		const last = items.get(l.to)!;
		for (let r = chain[0].rank + 1; r < last.rank; r++) chain.push(add({ rank: r, main: 0, cross: 12, at: 0, near: [] }));
		chain.push(last);
		chain.slice(1).forEach((item, k) => {
			item.near.push(chain[k]);
			chain[k].near.push(item);
		});
		return chain;
	});

	// Order each rank by its neighbors, then pull every item toward them without overlaps.
	const place = (layer: Item[], wanted: number[]) => {
		const gap = (a: Item, b: Item) => (a.cross + b.cross) / 2 + 30;
		const low = [...wanted];
		const high = [...wanted];
		for (let i = 1; i < layer.length; i++) low[i] = Math.max(low[i], low[i - 1] + gap(layer[i - 1], layer[i]));
		for (let i = layer.length - 2; i >= 0; i--) high[i] = Math.min(high[i], high[i + 1] - gap(layer[i], layer[i + 1]));
		layer.forEach((item, i) => (item.at = (low[i] + high[i]) / 2));
	};
	for (const layer of layers) place(layer, layer.map(() => 0));
	const pull = (layer: Item[], from: number) =>
		layer.map((item) => {
			const near = item.near.filter((n) => Math.sign(n.rank - item.rank) === from);
			return near.length ? mean(near.map((n) => n.at)) : item.at;
		});
	for (let pass = 0; pass < 12; pass++) {
		const down = pass % 2 === 0;
		for (const layer of down ? layers : [...layers].reverse()) {
			if (pass < 6) {
				const wanted = new Map(pull(layer, down ? -1 : 1).map((at, i) => [layer[i], at]));
				layer.sort((a, b) => wanted.get(a)! - wanted.get(b)!);
			}
			place(layer, pull(layer, down ? -1 : 1));
		}
	}
	for (const layer of layers) for (const item of layer) item.at = snap(item.at);

	const degree = (id: string, end: "from" | "to") => links.filter((l, i) => !back.has(i) && l[end] === id).length;
	const merges = links.map((l) => degree(l.to, "to") > 1 && degree(l.from, "from") === 1);
	const depth = layers.map((layer) => Math.max(...layer.map((i) => i.main)));
	const start: number[] = [0];
	for (let r = 0; r < layers.length; r++) {
		const labels = links.filter((l, i) => l.label && !back.has(i) && (merges[i] ? rank.get(l.to)! - 1 : rank.get(l.from)!) === r);
		const room = wide ? Math.max(0, ...labels.map((l) => labelWidth(l.label) + 66)) : labels.length ? 90 : 0;
		start[r + 1] = start[r] + depth[r] + snap(Math.max(66, room));
	}
	const center = (item: Item) => start[item.rank] + depth[item.rank] / 2;

	const point = (main: number, cross: number): Point => (wide ? [main, cross] : [cross, main]);
	const boxed = (text: string, main: number, cross: number) => {
		const w = labelWidth(text);
		const [x, y] = point(main, cross);
		return { text, x: x - w / 2, y: y - LABEL_H / 2, w, h: LABEL_H };
	};
	const lanes = { top: 0, bottom: 0 };
	const sceneLinks = links.map((l, i): SceneLink => {
		const { from, to, dashed, head } = l;
		const chain = chains[i];
		const a = chain[0];
		const b = chain[chain.length - 1];
		if (back.has(i)) {
			const spanned = layers.slice(b.rank, a.rank + 1);
			const first = (item: Item) => layers[item.rank][0] === item;
			const side = first(a) && first(b) ? "top" : "bottom";
			const sign = side === "top" ? -1 : 1;
			const edge = Math.max(...spanned.flat().map((item) => sign * item.at + item.cross / 2));
			const lane = sign * (edge + 42 + 36 * lanes[side]++);
			const shift = a === b ? a.main / 4 : 0;
			const out = center(a) + shift;
			const into = center(b) - shift;
			const points = [point(out, a.at + (sign * a.cross) / 2), point(out, lane), point(into, lane), point(into, b.at + (sign * b.cross) / 2)];
			return { from, to, dashed, head, points, label: l.label ? boxed(l.label, (out + into) / 2, lane) : undefined };
		}
		const points: Point[] = [point(center(a) + a.main / 2, a.at)];
		let label: SceneLink["label"];
		chain.slice(1).forEach((next, k) => {
			const prev = chain[k];
			const open = start[prev.rank] + depth[prev.rank];
			const close = start[next.rank];
			const bend = merges[i] ? close - 30 : open + 24;
			if (prev.at !== next.at) points.push(point(bend, prev.at), point(bend, next.at));
			const labelled = merges[i] ? k === chain.length - 2 : k === 0;
			// Before a merge the line is still its own; after a split it is too.
			if (l.label && labelled) label = merges[i] ? boxed(l.label, (open + bend) / 2, prev.at) : boxed(l.label, (bend + close - 15) / 2, next.at);
		});
		points.push(point(center(b) - b.main / 2, b.at));
		return { from, to, dashed, head, points, label };
	});

	const sceneNodes = nodes.map((n): SceneNode => {
		const item = items.get(n.id)!;
		const { lines, w, h } = sizes.get(n.id)!;
		const [x, y] = point(center(item), item.at);
		return { id: n.id, shape: n.shape, lines, x: x - w / 2, y: y - h / 2, w, h };
	});
	return frame(sceneNodes, sceneLinks);
}

export const layout = (source: DiagramSource, direction = source.direction): Scene =>
	source.kind === "sequence" ? layoutSequence(source) : layoutGraph(source, direction);
