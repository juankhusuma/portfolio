import { type CodeStep, CodeLines } from "./CodeLines";

export interface TraceStep {
	/** The text this step takes, or writes. It has to come next; white space before it is skipped. */
	take?: string;
	/** Text the step looks at and leaves in place. */
	look?: string;
	/** Lines of `code` at work, counted from 1. */
	lines?: number[];
	/** What is running, set in front of the note. */
	name?: string;
	note: string;
}

export interface TraceRow {
	depth: number;
	/** The parser at work before the node exists. Rows without one are there from the start. */
	parser?: string;
	node: string;
	/** Steps that start the parser and return the node. 0 is before the slide begins; without `built` the parser is still running at the end. */
	open?: number;
	built?: number;
	/** Steps that visit a finished node. */
	at?: number[];
}

export interface TraceProps {
	text: string;
	steps: TraceStep[];
	/** Text that earlier slides have taken. */
	done?: string;
	code?: string;
	tree?: TraceRow[];
	treeLabel?: string;
	/** "read" takes a text piece by piece, "write" lets it appear. */
	mode?: "read" | "write";
	size?: "tape" | "code";
}

/** Step 0 is the slide at rest, so anything from before it counts as -1. */
const since = (step: number) => (step > 0 ? step : -1);

/** Finds where each step lands, so a post only names the text and a typo stops the build. */
function locate(text: string, steps: TraceStep[], done: string) {
	if (!text.startsWith(done)) throw new Error(`Trace: the text does not start with ${JSON.stringify(done)}`);
	let cursor = done.length;
	const spans = steps.flatMap((step, i) => {
		const piece = step.take ?? step.look;
		if (!piece) return [];
		let start = cursor;
		while (!text.startsWith(piece, start) && /\s/.test(text[start] ?? "")) start++;
		if (!text.startsWith(piece, start)) throw new Error(`Trace: step ${i + 1} expects ${JSON.stringify(piece)}, but ${JSON.stringify(text.slice(start, start + 20))} comes next`);
		const end = start + piece.length;
		if (step.take) cursor = end;
		return [{ start, end, beat: step.take ? `${i + 1}` : `${i + 1}?` }];
	});
	const cuts = [...new Set([0, done.length, text.length, ...spans.flatMap((s) => [s.start, s.end])])].sort((a, b) => a - b);
	return cuts.slice(0, -1).flatMap((start, i) => {
		const beat = start < done.length ? "-1" : spans.filter((s) => s.start <= start && s.end >= cuts[i + 1]).map((s) => s.beat).join(" ") || undefined;
		// A line break and its indent never light up.
		return text.slice(start, cuts[i + 1]).split(/(\n\s*)/).filter(Boolean).map((part) => ({ text: part, beat: part[0] === "\n" ? undefined : beat }));
	});
}

/** A text next to the code that reads it or the tree it becomes, one step at a time. */
export function Trace({ text, steps, done = "", code, tree, treeLabel = "Syntax tree", mode = "read", size = "code" }: TraceProps) {
	const source = text.replace(/^\n+|\s+$/g, "");
	const codeSteps: CodeStep[] = steps.map((s) => ({ lines: s.lines ?? [], note: s.note }));
	return (
		<div className={`code trace trace-${mode}${tree ? " trace-with-tree" : ""}`}>
			<pre className={`trace-text trace-${size}`} tabIndex={-1}><code>
				{locate(source, steps, done).map((s, i) => <span key={i} data-beat={s.beat}>{s.text}</span>)}
			</code></pre>
			{code && <CodeLines code={code} steps={codeSteps} />}
			{tree && (
				<ul className="trace-tree" aria-label={treeLabel}>
					{tree.map((row, i) => (
						<li key={i} style={{ marginLeft: `calc(${row.depth} * var(--trace-indent))` }} data-depth={row.depth}>
							{row.parser && <span className="trace-parser" data-beat={since(row.open ?? 0)}>{row.parser}</span>}
							{(!row.parser || row.built !== undefined) && <span className="trace-node" data-beat={[since(row.built ?? 0), ...(row.at ?? [])].join(" ")}>{row.node}</span>}
						</li>
					))}
				</ul>
			)}
			<ol className="dg-steps code-notes">
				{steps.map((s, i) => <li key={i} data-beat={i + 1}>{s.name && <b>{s.name}</b>}{s.note}</li>)}
			</ol>
		</div>
	);
}
