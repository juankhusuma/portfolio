/**
 * Reads the part of Mermaid the blog uses. Two extra comments carry the story,
 * and Mermaid itself ignores them, so the source still renders on GitHub:
 *
 *   %% tip: text            explains the arrow on the line above
 *   %% step A->B: text      sets the order by hand, and may reuse an arrow
 *
 * Anything it does not know stops the build with the line number.
 */
export type Shape = "block" | "decision" | "round" | "store" | "dot";
export interface DiagramNode { id: string; label: string; shape: Shape }
export interface DiagramLink { from: string; to: string; label: string; dashed: boolean; head: "arrow" | "cross" | "none" }
export interface DiagramStep { link: number; text: string }
export interface DiagramSource {
	kind: "graph" | "sequence";
	direction: "LR" | "TD";
	nodes: DiagramNode[];
	links: DiagramLink[];
	steps: DiagramStep[];
}

const clean = (text: string) => text.trim().replace(/^"(.*)"$/, "$1").trim();
const ID = String.raw`\w+`;
const SHAPES: [RegExp, Shape][] = [
	[/^\[\((.+?)\)\]/, "store"],
	[/^\(\[(.+?)\]\)/, "round"],
	[/^\(\((.+?)\)\)/, "round"],
	[/^\[("[^"]*"|[^\]]+)\]/, "block"],
	[/^\{("[^"]*"|[^}]+)\}/, "decision"],
	[/^\(("[^"]*"|[^)]+)\)/, "round"],
];
const ARROW = /^\s*(?:(--|==|-\.)\s+([^|]+?)\s+)?(-->|---|-\.->|-\.-|==>|===|--x)\s*(?:\|([^|]*)\|)?\s*/;

export function parseMermaid(code: string): DiagramSource {
	const lines = code.split("\n").map((text, i) => ({ text: text.trim().replace(/;$/, ""), number: i + 1 })).filter((l) => l.text);
	const nodes = new Map<string, DiagramNode>();
	const links: DiagramLink[] = [];
	const tips = new Map<number, string>();
	const custom: { from: string; to: string; text: string; number: number }[] = [];
	const fail = (number: number, why: string): never => {
		throw new Error(`Diagram, line ${number}: ${why}\n  ${code.split("\n")[number - 1]?.trim() ?? ""}`);
	};

	const header = lines.shift();
	const type = header?.text.match(/^(flowchart|graph|sequenceDiagram|stateDiagram-v2|stateDiagram)(?:\s+(\w+))?$/);
	if (!header || !type) return fail(header?.number ?? 1, "start with flowchart, sequenceDiagram or stateDiagram-v2.");
	const kind = type[1] === "sequenceDiagram" ? "sequence" : "graph";
	const isState = type[1].startsWith("state");
	let direction: "LR" | "TD" = "TD";
	const setDirection = (value: string, number: number) => {
		if (!/^(LR|TD|TB)$/.test(value)) fail(number, `direction ${value} is not supported. Use LR or TD.`);
		direction = value === "LR" ? "LR" : "TD";
	};
	if (type[2]) setDirection(type[2], header.number);

	const node = (id: string, label?: string, shape?: Shape) => {
		const known = nodes.get(id);
		if (!known) nodes.set(id, { id, label: clean(label ?? id), shape: shape ?? "block" });
		else if (label !== undefined) Object.assign(known, { label: clean(label), shape: shape ?? known.shape });
		return id;
	};

	const readMessage = (text: string, number: number) => {
		const actor = text.match(new RegExp(`^(?:participant|actor)\\s+(${ID})(?:\\s+as\\s+(.+))?$`));
		if (actor) return void node(actor[1], actor[2] ?? actor[1]);
		const m = text.match(new RegExp(`^(${ID})\\s*(-->>|->>|--x|-x|-->|->)\\s*(${ID})\\s*:\\s*(.+)$`));
		if (!m) return fail(number, "only participant, actor and messages such as A->>B: text are supported.");
		links.push({ from: node(m[1]), to: node(m[3]), label: clean(m[4]), dashed: m[2].startsWith("--"), head: m[2].endsWith("x") ? "cross" : m[2].endsWith(">>") ? "arrow" : "none" });
	};

	const readState = (text: string, number: number) => {
		const named = text.match(new RegExp(`^state\\s+"([^"]+)"\\s+as\\s+(${ID})$`));
		if (named) return void node(named[2], named[1]);
		const m = text.match(new RegExp(`^(\\[\\*\\]|${ID})\\s*-->\\s*(\\[\\*\\]|${ID})(?:\\s*:\\s*(.+))?$`));
		if (m) {
			const from = m[1] === "[*]" ? node("start", "", "dot") : node(m[1]);
			const to = m[2] === "[*]" ? node("end", "", "dot") : node(m[2]);
			links.push({ from, to, label: clean(m[3] ?? ""), dashed: false, head: "arrow" });
			return;
		}
		const described = text.match(new RegExp(`^(${ID})\\s*:\\s*(.+)$`));
		if (!described) return fail(number, "only transitions and state names are supported.");
		node(described[1], described[2]);
	};

	const readFlow = (text: string, number: number) => {
		let rest = text;
		const readNode = () => {
			const id = rest.match(/^\w+/)?.[0];
			if (!id) return fail(number, "expected a node here.");
			rest = rest.slice(id.length);
			for (const [pattern, shape] of SHAPES) {
				const m = rest.match(pattern);
				if (!m) continue;
				rest = rest.slice(m[0].length);
				return node(id, m[1], shape);
			}
			return node(id);
		};
		let from = readNode();
		while (rest.trim()) {
			const m = rest.match(ARROW);
			if (!m) return fail(number, `cannot read "${rest.trim()}".`);
			rest = rest.slice(m[0].length);
			const to = readNode();
			links.push({ from, to, label: clean(m[4] ?? m[2] ?? ""), dashed: m[3].includes("."), head: m[3].endsWith(">") ? "arrow" : m[3].endsWith("x") ? "cross" : "none" });
			from = to;
		}
	};

	for (const { text, number } of lines) {
		if (text.startsWith("%%")) {
			const tip = text.match(/^%%\s*tip:\s*(.+)$/);
			const step = text.match(new RegExp(`^%%\\s*step\\s+(\\[\\*\\]|${ID})\\s*->\\s*(\\[\\*\\]|${ID})\\s*:\\s*(.+)$`));
			if (tip && !links.length) fail(number, "a tip needs an arrow above it.");
			if (tip) tips.set(links.length - 1, tip[1]);
			else if (step) custom.push({ from: step[1] === "[*]" ? "start" : step[1], to: step[2] === "[*]" ? "end" : step[2], text: step[3], number });
			else if (/^%%\s*(tip|step)\b/.test(text)) fail(number, "write %% tip: text, or %% step A->B: text.");
			continue;
		}
		const turn = text.match(/^direction\s+(\w+)$/);
		if (turn) setDirection(turn[1], number);
		else if (kind === "sequence") readMessage(text, number);
		else if (isState) readState(text, number);
		else readFlow(text, number);
	}
	if (!links.length) fail(header.number, "the diagram has no arrows.");

	const name = (id: string) => nodes.get(id)!.label || id;
	const steps = custom.length
		? custom.map(({ from, to, text, number }) => {
				const link = links.findIndex((l) => l.from === from && l.to === to);
				if (link < 0) fail(number, `there is no arrow from ${from} to ${to}.`);
				return { link, text };
			})
		: links.map((l, link) => ({ link, text: tips.get(link) ?? (l.label || `${name(l.from)} to ${name(l.to)}`) }));

	return { kind, direction, nodes: [...nodes.values()], links, steps };
}
