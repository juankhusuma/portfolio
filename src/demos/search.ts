// The pictures and numbers about search in the Lexin report. Everything is calculated here at build time,
// and the build stops if an example no longer shows what the text next to it says.
import type { PlotShape } from "@ds/deck/Plot";

type Point = [x: number, y: number];
const must = (ok: boolean, what: string) => {
	if (!ok) throw new Error(`Search demo: ${what}`);
};
const rad = (deg: number) => (deg * Math.PI) / 180;

/* Cosine similarity */
const origin: Point = [40, 350];
const arrow = (deg: number, length: number): Point => [origin[0] + Math.cos(rad(deg)) * length, origin[1] - Math.sin(rad(deg)) * length];
const arc = (from: number, to: number, r: number): Point[] => Array.from({ length: 25 }, (_, i) => arrow(from + ((to - from) * i) / 24, r));
const [ASKED, THEFT, OTHER] = [58, 70, 6];
export const cosines = { theft: Math.cos(rad(THEFT - ASKED)).toFixed(2), other: Math.cos(rad(ASKED - OTHER)).toFixed(2) };
const vector = (deg: number, length: number, text: string, at: string, label: Point): PlotShape[] => [
	{ kind: "line", path: [origin, arrow(deg, length)], at },
	{ kind: "point", to: arrow(deg, length), size: 15, at },
	{ kind: "text", to: label, text, at },
];
export const cosine: PlotShape[] = [
	{ kind: "line", path: [[40, 12], origin, [468, 350]], soft: true },
	...vector(ASKED, 270, "question", "1", [arrow(ASKED, 270)[0] + 18, arrow(ASKED, 270)[1] + 6]),
	...vector(THEFT, 320, "livestock theft", "2", [arrow(THEFT, 320)[0] + 18, arrow(THEFT, 320)[1] + 6]),
	{ kind: "line", path: arc(ASKED, THEFT, 150), at: "2" },
	...vector(OTHER, 380, "notary fees", "3", [arrow(OTHER, 380)[0] - 90, arrow(OTHER, 380)[1] - 18]),
	{ kind: "line", path: arc(OTHER, ASKED, 90), at: "3" },
];

/* The same 40 points for naive search and HNSW */
const points: Point[] = Array.from({ length: 40 }, (_, i) => [((i + 1) * 0.7548776662) % 1, ((i + 1) * 0.569840291) % 1]);
const query: Point = [0.7, 0.42];
const distance = (a: Point, b: Point) => Math.hypot((a[0] - b[0]) * 440, (a[1] - b[1]) * 350);
const nearest = (ids: number[], to: Point) => [...ids].sort((a, b) => distance(points[a], to) - distance(points[b], to));
const all = points.map((_, i) => i);
const best = nearest(all, query).slice(0, 3);
const plane = ([x, y]: Point): Point => [20 + x * 440, 20 + y * 350];

export const collection = points.length;
export const naive: PlotShape[] = [
	...all.map((i): PlotShape => ({ kind: "line", path: [plane(query), plane(points[i])], at: "2?" })),
	...best.map((i): PlotShape => ({ kind: "line", path: [plane(query), plane(points[i])], at: "3" })),
	...points.map((p): PlotShape => ({ kind: "point", to: plane(p), size: 12, soft: true })),
	...best.map((i): PlotShape => ({ kind: "point", to: plane(points[i]), size: 15, at: "3" })),
	{ kind: "point", to: plane(query), size: 21, at: "1" },
];

/* HNSW: each layer holds a part of the one below it. A search walks to the nearest point, then goes down. */
/** Picks points that lie far apart, so that the small upper layers still cover the whole picture. */
const spread = (count: number) => {
	const picked = [0];
	while (picked.length < count) {
		const gap = (i: number) => Math.min(...picked.map((j) => distance(points[i], points[j])));
		picked.push(all.filter((i) => !picked.includes(i)).sort((a, b) => gap(b) - gap(a))[0]);
	}
	return picked;
};
const layers = [
	{ ids: all, top: 226, height: 152, links: 4 },
	{ ids: spread(12), top: 108, height: 90, links: 3 },
	{ ids: spread(4), top: 12, height: 68, links: 2 },
];
const graph = layers.map(({ ids, links }) => {
	const near = new Map(ids.map((i) => [i, new Set<number>()]));
	for (const i of ids) for (const j of nearest(ids.filter((k) => k !== i), points[i]).slice(0, links)) near.get(i)!.add(j) && near.get(j)!.add(i);
	return near;
});
const inLayer = (layer: number, [x, y]: Point): Point => [30 + x * 420, layers[layer].top + 12 + y * (layers[layer].height - 24)];
const looked = new Set<number>();
let at = nearest(layers[2].ids, query).at(-1)!;
looked.add(at);
const walks = [2, 1].map((layer) => {
	const walk = [at];
	for (;;) {
		const next = [...graph[layer].get(at)!];
		for (const i of next) looked.add(i);
		const closer = nearest([at, ...next], query)[0];
		if (closer === at) return walk;
		walk.push((at = closer));
	}
});
must(walks[0].length > 1 && walks[1].length === 1, "the search should move on the top layer and stay in place on the middle one");
// On the last layer the search keeps the best few it has seen, and stops when none of them leads closer.
const KEEP = 4;
const entry = at;
let kept = [entry];
const opened = new Set<number>();
const trail: [number, number][] = [];
for (;;) {
	const open = nearest(kept, query).find((i) => !opened.has(i));
	if (open === undefined) break;
	opened.add(open);
	for (const i of graph[0].get(open)!) {
		if (!kept.includes(i)) trail.push([open, i]);
		looked.add(i);
		kept.push(i);
	}
	kept = nearest([...new Set(kept)], query).slice(0, KEEP);
}
must(kept.slice(0, 3).join() === best.join(), "HNSW should find the same three points as the naive search");
export const compared = looked.size;
must(compared < collection / 2, "HNSW should compare fewer than half of the points");

const band = (layer: number): Point[] => {
	const { top, height } = layers[layer];
	return [[12, top], [468, top], [468, top + height], [12, top + height]];
};
const step = (layer: number) => `${3 - layer}`;
export const hnsw: PlotShape[] = [
	...[0, 1, 2].map((l): PlotShape => ({ kind: "area", path: band(l), soft: true })),
	...graph.flatMap((near, l) => [...near].flatMap(([i, js]) => [...js].filter((j) => j > i).map((j): PlotShape => ({ kind: "line", path: [inLayer(l, points[i]), inLayer(l, points[j])], soft: true })))),
	...layers.flatMap(({ ids }, l) => ids.map((i): PlotShape => ({ kind: "point", to: inLayer(l, points[i]), size: 9, soft: true }))),
	...[0, 1, 2].map((l): PlotShape => ({ kind: "point", to: inLayer(l, query), size: 18, at: "1" })),
	...walks.flatMap((walk, k): PlotShape[] => [
		{ kind: "line", path: walk.map((i) => inLayer(2 - k, points[i])), at: step(2 - k) },
		...walk.map((i): PlotShape => ({ kind: "point", to: inLayer(2 - k, points[i]), size: 12, at: step(2 - k) })),
		{ kind: "line", path: [inLayer(2 - k, points[walk.at(-1)!]), inLayer(1 - k, points[walk.at(-1)!])], dashed: true, at: step(1 - k) },
	]),
	...trail.map(([i, j]): PlotShape => ({ kind: "line", path: [inLayer(0, points[i]), inLayer(0, points[j])], at: "3" })),
	...[...new Set([entry, ...trail.flat()])].map((i): PlotShape => ({ kind: "point", to: inLayer(0, points[i]), size: 9, at: "3" })),
	...best.map((i): PlotShape => ({ kind: "point", to: inLayer(0, points[i]), size: 15, at: "4" })),
];

/* LSH: random lines through the center give every direction a code, one bit per line */
const center: Point = [240, 195];
const around = (deg: number, r: number): Point => [center[0] + Math.cos(rad(deg)) * r, center[1] - Math.sin(rad(deg)) * r];
const cuts = [24, 81, 143];
const code = (deg: number) => cuts.map((c) => (Math.sin(rad(deg - c)) >= 0 ? "1" : "0")).join("");
const ring = Array.from({ length: 24 }, (_, i) => (((i + 1) * 0.618034 * 360) % 360));
const asked = 329;
const turn = (a: number, b: number) => Math.min(Math.abs(a - b), 360 - Math.abs(a - b));
const bucket = ring.filter((d) => code(d) === code(asked));
const closest = [...ring].sort((a, b) => turn(a, asked) - turn(b, asked))[0];
must(code(closest) !== code(asked) && bucket.length > 1, "the closest point should be just outside the bucket");
const edges = [...cuts, ...cuts.map((c) => c + 180)].sort((a, b) => a - b);
const wedges = edges.map((from, i) => ({ from, to: edges[i + 1] ?? edges[0] + 360 }));
const home = wedges.find((w) => code((w.from + w.to) / 2) === code(asked))!;
export const lshSize = { all: ring.length, bucket: bucket.length, code: code(asked) };
export const lsh: PlotShape[] = [
	{ kind: "area", path: [center, ...Array.from({ length: 13 }, (_, i) => around(home.from + ((home.to - home.from) * i) / 12, 165))], soft: true, at: "3" },
	...cuts.map((c, i): PlotShape => ({ kind: "line", path: [around(c, 188), around(c + 180, 188)], at: i ? "2" : "1" })),
	...wedges.map((w): PlotShape => ({ kind: "text", to: [around((w.from + w.to) / 2, 96)[0], around((w.from + w.to) / 2, 96)[1] + 6], text: code((w.from + w.to) / 2), anchor: "middle", at: "2" })),
	...ring.map((d): PlotShape => ({ kind: "point", to: around(d, 165), size: 12, soft: true })),
	...bucket.map((d): PlotShape => ({ kind: "point", to: around(d, 165), size: 15, at: "3" })),
	{ kind: "point", to: around(closest, 165), size: 15, at: "4" },
	{ kind: "point", to: around(asked, 165), size: 21, at: "3" },
];

/* BM25, as Elasticsearch calculates it with its default settings */
const K1 = 1.2;
const B = 0.75;
export const items = ["pencurian ternak", "pencurian pada waktu ada kebakaran", "di waktu malam dalam sebuah rumah", "oleh dua orang atau lebih", "dengan merusak"];
const words = items.map((t) => t.split(" "));
const average = words.reduce((n, w) => n + w.length, 0) / words.length;
const holding = (word: string) => words.flatMap((w, i) => (w.includes(word) ? [i] : []));
const idf = (word: string) => Math.log(1 + (words.length - holding(word).length + 0.5) / (holding(word).length + 0.5));
const bm25 = (word: string, item: number) => {
	const count = words[item].filter((w) => w === word).length;
	return (idf(word) * count) / (count + K1 * (1 - B + (B * words[item].length) / average));
};
const total = (text: string, item: number) => text.split(" ").reduce((sum, w) => sum + (holding(w).length ? bm25(w, item) : 0), 0);
const show = (n: number) => n.toFixed(2);
export const scores = {
	average,
	rows: [0, 1].map((i) => ({ text: items[i], length: words[i].length, theft: show(bm25("pencurian", i)), livestock: show(bm25("ternak", i)), total: show(total("pencurian ternak", i)) })),
};
/** The rows of the index that the slides talk about. */
export const index = ["pencurian", "ternak", "kebakaran", "malam", "orang", "merusak"].map((w) => `${w.padEnd(10)} -> ${holding(w).map((i) => `item ${i + 1}`).join(", ")}`).join("\n");
const paraphrase = items.map((_, i) => total("mengambil sapi orang lain", i));
must(paraphrase.filter(Boolean).length === 1 && paraphrase[3] > 0, "the paraphrase should only find item 4");

const saturation = (count: number) => count / (count + K1);
const chart = (count: number, value: number): Point => [48 + (count / 10) * 408, 342 - value * 300];
export const curve: PlotShape[] = [
	{ kind: "line", path: [[48, 24], [48, 342], [468, 342]], soft: true },
	{ kind: "line", path: [chart(0, 1), chart(10, 1)], soft: true, dashed: true },
	{ kind: "text", to: [48, 372], text: "0", anchor: "middle" },
	{ kind: "text", to: [456, 372], text: "10 times", anchor: "end" },
	{ kind: "text", to: [456, 32], text: "maximum", anchor: "end" },
	{ kind: "line", path: Array.from({ length: 61 }, (_, i) => chart(i / 6, saturation(i / 6))) },
	...[[1, "1"], [2, "2"], [10, "3"]].map(([n, s]): PlotShape => ({ kind: "point", to: chart(+n, saturation(+n)), size: 18, at: `${s}` })),
];
export const saturated = [1, 2, 10].map((n) => Math.round(saturation(n) * 100));
