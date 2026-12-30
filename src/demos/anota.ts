// The pictures and numbers of the ANOTA report. Load test values come from the thesis. The kappa counts are a made-up example,
// and the build stops if its results no longer match what the text says.
import type { PlotShape } from "@ds/deck/Plot";

const must = (ok: boolean, what: string) => {
	if (!ok) throw new Error(`ANOTA demo: ${what}`);
};

/* One marked word. Tokens are numbered from 0, and the end index is not included. */
const tokens = ["People", "get", "certain", "disease", "because", "of"];
const [START, END] = [3, 4];
must(tokens.slice(START, END).join(" ") === "disease", "the marked span is not the word 'disease'");
const cell = (i: number) => ({ x: (i % 3) * 160, y: Math.floor(i / 3) * 120 });
const marked = cell(START);
export const span: PlotShape[] = [
	...tokens.flatMap((word, i): PlotShape[] => {
		const { x, y } = cell(i);
		return [
			{ kind: "area", path: [[x, y + 30], [x + 148, y + 30], [x + 148, y + 88], [x, y + 88]], soft: true },
			{ kind: "text", to: [x + 14, y + 66], text: word },
			{ kind: "text", to: [x, y + 20], text: String(i), at: "1" },
		];
	}),
	{ kind: "line", path: [[marked.x, marked.y + 94], [marked.x + 148, marked.y + 94]], at: "2" },
	{ kind: "line", path: [[marked.x + 74, marked.y + 94], [marked.x + 74, marked.y + 144]], at: "3" },
	{ kind: "point", to: [marked.x + 74, marked.y + 144], size: 13, at: "3" },
	{ kind: "text", to: [marked.x + 94, marked.y + 151], text: "diseases", at: "3" },
];

/* Cohen's kappa for ten places in a text */
const both = 4, neither = 4, onlyAnnotator = 1, onlyReviewer = 1;
const total = both + neither + onlyAnnotator + onlyReviewer;
const annotator = (both + onlyAnnotator) / total;
const reviewer = (both + onlyReviewer) / total;
const observed = (both + neither) / total;
const chance = annotator * reviewer + (1 - annotator) * (1 - reviewer);
const value = (observed - chance) / (1 - chance);
must([observed, chance, value].map((n) => n.toFixed(2)).join() === "0.80,0.50,0.60", "the kappa example changed");
export const kappa = [
	String.raw`\at{1}{p_o} = \frac{${both} + ${neither}}{${total}} = \at{1}{${observed.toFixed(1)}}`,
	String.raw`\at{2}{p_e} = ${annotator} \cdot ${reviewer} + ${1 - annotator} \cdot ${1 - reviewer} = \at{2}{${chance.toFixed(1)}}`,
	String.raw`\at{3}{\kappa} = \frac{p_o - p_e}{1 - p_e} = \frac{${observed.toFixed(1)} - ${chance.toFixed(1)}}{1 - ${chance.toFixed(1)}} = \at{3}{${value.toFixed(1)}}`,
];

/* 95th percentile response time per endpoint with 150 users, in milliseconds */
const p95: [name: string, ms: number][] = [
	["log in", 46000],
	["annotations", 6800],
	["assigned docs", 5200],
	["one document", 4400],
	["review queue", 4300],
	["projects", 4300],
	["annotate", 4000],
	["review", 4000],
	["error types", 3700],
	["reviews", 3600],
];
const [LEFT, FULL, ROW] = [172, 236, 38];
const slowest = Math.max(...p95.map(([, ms]) => ms));
export const latency: PlotShape[] = p95.flatMap(([name, ms], i): PlotShape[] => {
	const y = 6 + i * ROW;
	const end = LEFT + (ms / slowest) * FULL;
	const at = i ? "1" : "2";
	return [
		{ kind: "text", to: [0, y + 18], text: name },
		{ kind: "area", path: [[LEFT, y], [end, y], [end, y + 22], [LEFT, y + 22]], at },
		{ kind: "text", to: [end + 8, y + 18], text: `${(ms / 1000).toFixed(i ? 1 : 0)} s`, at },
	];
});
