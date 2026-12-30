import { Icon } from "../components/Icon";
import { LABEL, layout, type Scene, type SceneNode, TEXT } from "./layout";
import { parseMermaid } from "./mermaid";

export interface DiagramProps {
	/** Mermaid source: flowchart, sequenceDiagram or stateDiagram-v2. See mermaid.ts for the two story comments. */
	code: string;
	/** What the diagram shows, in one sentence, for people who cannot see it. */
	title: string;
	/** Play, back and next buttons. Leave out when something else drives it, such as a Deck. */
	controls?: boolean;
}

/** Corners step in whole blocks; nothing in the system is round or slanted. */
function outline({ shape, x, y, w, h }: SceneNode) {
	const cut = (steps: number, dx: number, dy: number) => {
		let d = `M${x + steps * dx} ${y}H${x + w - steps * dx}`;
		for (let i = 0; i < steps; i++) d += `v${dy}h${dx}`;
		d += `V${y + h - steps * dy}`;
		for (let i = 0; i < steps; i++) d += `h${-dx}v${dy}`;
		d += `H${x + steps * dx}`;
		for (let i = 0; i < steps; i++) d += `v${-dy}h${-dx}`;
		d += `V${y + steps * dy}`;
		for (let i = 0; i < steps; i++) d += `h${dx}v${-dy}`;
		return `${d}z`;
	};
	if (shape === "decision") return cut(4, 9, (h - 12) / 8);
	if (shape === "round") return cut(2, 6, 6);
	return `M${x} ${y}h${w}v${h}h${-w}z`;
}

const HEAD = "M0 -1.5h-5v-3h-5v-3h-5v15h5v-3h5v-3h5z";
const CROSS = "M-3 -3v-6h-6v6h6zM3 -3v-6h6v6h-6zM-3 3v6h-6v-6h6zM3 3v6h6v-6h-6zM-3 -3h6v6h-6z";

function SceneView({ scene, className }: { scene: Scene; className: string }) {
	const { width, height } = scene;
	return (
		<svg className={`dg-scene ${className}`} width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
			{scene.lifelines.map((l) => <path key={l.x} className="dg-life" d={`M${l.x} ${l.y1}V${l.y2}`} />)}
			{scene.links.map((link, i) => {
				const d = `M${link.points.map((p) => p.join(" ")).join("L")}`;
				const [[ax, ay], [bx, by]] = link.points.slice(-2);
				const angle = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
				return (
					<g key={i} className="dg-link" data-link={i} data-points={link.points.flat().join(" ")} data-from={link.from} data-to={link.to}>
						<path className="dg-line" d={d} strokeDasharray={link.dashed ? "9 6" : undefined} />
						<path className="dg-live" d={d} pathLength={1} strokeDasharray="0 2" />
						{link.head !== "none" && (
							<path className="dg-head" d={link.head === "cross" ? CROSS : HEAD} transform={`translate(${bx} ${by}) rotate(${link.head === "cross" ? 0 : angle})`} />
						)}
					</g>
				);
			})}
			{scene.nodes.map((n) => (
				<g key={n.id} className={`dg-node dg-${n.shape}`} data-node={n.id} data-box={`${n.x} ${n.y} ${n.w} ${n.h}`}>
					<path className="dg-box" d={outline(n)} />
					{n.id === "end" && n.shape === "dot" && <rect className="dg-hole" x={n.x + 6} y={n.y + 6} width={12} height={12} />}
					{n.shape === "store" && <path className="dg-rim" d={`M${n.x} ${n.y + 9}h${n.w}`} />}
					{(["pixel", "smooth"] as const).map((face) => (
						<text key={face} className={`dg-${face}`} fontSize={TEXT} textAnchor="middle">
							{n.lines.map((line, i) => (
								<tspan key={i} x={n.x + n.w / 2} y={n.y + n.h / 2 + 6 + (i - (n.lines.length - 1) / 2) * 24}>{line}</tspan>
							))}
						</text>
					))}
				</g>
			))}
			{scene.links.map(({ label: b }, i) => b && (
				<g key={i} className="dg-label" data-label={i} data-box={`${b.x} ${b.y} ${b.w} ${b.h}`}>
					<rect x={b.x} y={b.y} width={b.w} height={b.h} />
					<text fontSize={LABEL} textAnchor="middle" x={b.x + b.w / 2} y={b.y + b.h / 2 + 5}>{b.text}</text>
				</g>
			))}
			<g className="dg-packet">{[6, 9, 15].map((s) => <rect key={s} width={s} height={s} x={-s / 2} y={-s / 2} />)}</g>
		</svg>
	);
}

/**
 * A Mermaid diagram drawn in blocks. The page gets finished SVG and a written
 * list of the steps; `createDiagramPlayer` then moves a packet through them.
 */
export function Diagram({ code, title, controls = false }: DiagramProps) {
	const source = parseMermaid(code);
	const turned = source.kind === "graph" && source.direction === "LR";
	return (
		<div className="dg" data-diagram data-kind={source.kind} data-steps={source.steps.map((s) => s.link).join(" ")} data-controls={controls || undefined}>
			<div className="dg-view" role="img" aria-label={title}>
				<SceneView scene={layout(source)} className={turned ? "dg-wide" : ""} />
				{/* A row of blocks is unreadable on a phone, so it gets the same graph running down. */}
				{turned && <SceneView scene={layout(source, "TD")} className="dg-tall" />}
				<div className="dg-tip" aria-hidden="true" />
			</div>
			{controls && (
				<div className="dg-controls">
					<button type="button" className="button button-icon" data-do="play" aria-label="Play">
						<Icon name="play" /><Icon name="pause" />
					</button>
					<button type="button" className="button button-icon button-text" data-do="back" aria-label="Previous step"><Icon name="arrow-left" /></button>
					<button type="button" className="button button-icon button-text" data-do="next" aria-label="Next step"><Icon name="arrow-right" /></button>
				</div>
			)}
			<ol className="dg-steps">{source.steps.map((s, i) => <li key={i}>{s.text}</li>)}</ol>
		</div>
	);
}
