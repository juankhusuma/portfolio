import type { ReactNode } from "react";

type At = [x: number, y: number];
/**
 * What a plot is made of. `at` lists the steps a shape belongs to: "2 4" lights it up and leaves it there,
 * "3?" shows it at step 3 only. A shape without `at` is part of the ground.
 */
export type PlotShape = { at?: string; soft?: boolean } & (
	| { kind: "point"; to: At; size?: number }
	| { kind: "line"; path: At[]; dashed?: boolean }
	| { kind: "area"; path: At[] }
	| { kind: "text"; to: At; text: string; anchor?: "start" | "middle" | "end" }
);

export interface PlotProps {
	/** Says what the picture shows, for assistive technology. */
	title: string;
	shapes: PlotShape[];
	steps: { name?: string; note: ReactNode }[];
	width?: number;
	height?: number;
}

const line = (path: At[]) => path.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** Points, lines and areas on a plane, told one step at a time. Small enough to stay readable on a phone. */
export function Plot({ title, shapes, steps, width = 480, height = 390 }: PlotProps) {
	return (
		<div className="code plot">
			<svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={title} preserveAspectRatio="xMinYMid meet">
				{shapes.map((s, i) => {
					const common = { "data-beat": s.at, className: `plot-${s.kind}${s.soft ? " plot-soft" : ""}` };
					if (s.kind === "point") {
						const size = s.size ?? 9;
						return <rect {...common} key={i} x={s.to[0] - size / 2} y={s.to[1] - size / 2} width={size} height={size} />;
					}
					if (s.kind === "line") return <polyline {...common} key={i} points={line(s.path)} strokeDasharray={s.dashed ? "6 6" : undefined} />;
					if (s.kind === "area") return <polygon {...common} key={i} points={line(s.path)} />;
					return <text {...common} key={i} x={s.to[0]} y={s.to[1]} textAnchor={s.anchor ?? "start"}>{s.text}</text>;
				})}
			</svg>
			<ol className="dg-steps code-notes">
				{steps.map((s, i) => <li key={i} data-beat={i + 1}>{s.name && <b>{s.name}</b>}{s.note}</li>)}
			</ol>
		</div>
	);
}
