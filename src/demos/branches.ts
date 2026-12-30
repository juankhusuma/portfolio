import type { PlotShape } from "@ds/deck/Plot";

/** The branches of one sprint, drawn as lanes. Time runs to the right. */
const lanes = { master: 36, hotfix: 96, staging: 172, coldfix: 232, "PBI-4": 298, "PBI-13": 358 };
type Lane = keyof typeof lanes;
type Stop = [lane: Lane, x: number];

const at = ([lane, x]: Stop): [number, number] => [x, lanes[lane]];
/** Commits along a path, joined by lines. */
const walk = (step: string, ...stops: Stop[]): PlotShape[] => [
	{ kind: "line", path: stops.map(at), at: step },
	...stops.map((stop): PlotShape => ({ kind: "point", to: at(stop), size: 13, at: step })),
];

export const branches: PlotShape[] = [
	...Object.entries(lanes).flatMap(([name, y]): PlotShape[] => [
		{ kind: "text", to: [0, y + 7], text: name },
		{ kind: "line", path: [[92, y], [480, y]], soft: true },
	]),
	...walk("1", ["staging", 108], ["PBI-4", 126], ["PBI-4", 158]),
	...walk("1", ["staging", 108], ["PBI-13", 126], ["PBI-13", 168], ["PBI-13", 206]),
	...walk("2", ["PBI-4", 158], ["staging", 182]),
	...walk("2", ["PBI-13", 206], ["staging", 232]),
	...walk("2", ["staging", 108], ["staging", 182], ["staging", 232]),
	...walk("3", ["staging", 232], ["coldfix", 256], ["coldfix", 288], ["staging", 312]),
	...walk("4", ["staging", 312], ["master", 340]),
	...walk("5", ["master", 340], ["hotfix", 366], ["hotfix", 404], ["master", 430]),
];
