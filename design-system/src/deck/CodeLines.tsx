export interface CodeStep {
	/** Line numbers this step points at, counted from 1. */
	lines: number[];
	note: string;
}

/** Code whose lines invert while a step points at them. */
export function CodeLines({ code, steps }: { code: string; steps: CodeStep[] }) {
	const lines = code.replace(/^\n+|\s+$/g, "").split("\n");
	const beats = (n: number) => steps.flatMap((s, i) => (s.lines.includes(n) ? [i + 1] : [])).join(" ");
	return (
		<pre className="code-lines" tabIndex={-1}><code>
			{lines.map((line, i) => {
				const indent = line.length - line.trimStart().length;
				return <span key={i} data-beat={beats(i + 1) || undefined} style={{ paddingLeft: `calc(${indent + 2}ch + 9px)` }}>{line.trimStart() || " "}{"\n"}</span>;
			})}
		</code></pre>
	);
}
