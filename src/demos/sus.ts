// The usability test of Navigo: 40 people, 10 answers each, as printed in the report. Scores are calculated here
// at build time, and the build stops if the average differs from the one in the report.
import type { PlotShape } from "@ds/deck/Plot";

const answers = `
5353514141 5251525251 5251525243 4351515251 5253525251 4151524152 5351524244 5222525122 5152533231 4251525143
5231523254 4141434242 5241435254 3254514251 4151515144 5243424154 5244535241 5241514144 4243515253 5241515245
4251535151 5252514153 5151515114 5154515255 5254514151 5153545154 4241515131 5252414124 5141414254 5144425155
4142415153 4142524153 4151514154 4253525351 4141514152 4151515154 5141513153 5151515155 5332523142 5151425151
`.trim().split(/\s+/);

/** Odd questions are positive and count from 1 up, even ones are negative and count from 5 down. */
const points = (row: string) => [...row].map((a, i) => (i % 2 ? 5 - Number(a) : Number(a) - 1));
const score = (row: string) => points(row).reduce((a, b) => a + b) * 2.5;
const scores = answers.map(score);
const mean = scores.reduce((a, b) => a + b) / scores.length;
if (answers.length !== 40 || mean !== 83.3125) throw new Error(`SUS demo: ${answers.length} answers with an average of ${mean}`);
if (Math.min(...scores) !== 75 || Math.max(...scores) !== 95) throw new Error("SUS demo: the text says 75 to 95");

const first = points(answers[0]);
const positive = first.filter((_, i) => i % 2 === 0);
const negative = first.filter((_, i) => i % 2);
const sum = (list: number[]) => list.reduce((a, b) => a + b);
export const susMath = [
	String.raw`\at{1}{\text{positive}} = ${positive.join("+")} = \at{1}{${sum(positive)}}`,
	String.raw`\at{2}{\text{negative}} = ${negative.join("+")} = \at{2}{${sum(negative)}}`,
	String.raw`\at{3}{\text{score}} = (${sum(positive)} + ${sum(negative)}) \cdot 2.5 = \at{3}{${scores[0]}}`,
];

const x = (value: number) => 12 + ((value - 65) / 35) * 456;
const BASE = 330;
const seen = new Map<number, number>();
export const susPlot: PlotShape[] = [
	{ kind: "line", path: [[0, BASE], [480, BASE]], soft: true },
	...[70, 80, 90, 100].map((v): PlotShape => ({ kind: "text", to: [x(v), BASE + 28], text: String(v), anchor: v === 100 ? "end" : "middle" })),
	...[...scores].sort((a, b) => a - b).map((s): PlotShape => {
		const n = seen.get(s) ?? 0;
		seen.set(s, n + 1);
		return { kind: "point", to: [x(s), BASE - 18 - n * 28], size: 22, at: "1" };
	}),
	{ kind: "line", path: [[x(mean), 40], [x(mean), BASE]], at: "2" },
	{ kind: "text", to: [x(mean), 26], text: mean.toFixed(1), anchor: "middle", at: "2" },
	{ kind: "line", path: [[x(68), 40], [x(68), BASE]], at: "3", dashed: true },
	{ kind: "text", to: [x(68), 26], text: "68", anchor: "middle", at: "3" },
];
