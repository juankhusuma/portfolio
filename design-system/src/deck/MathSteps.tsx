import katex from "katex";
import "katex/dist/katex.min.css";

export interface MathStepsProps {
	/** LaTeX, one string per equation. `\at{2}{count}` marks the part that step 2 is about, `\at{2 3}{count}` one that two steps share. */
	tex: string[];
	steps: string[];
}

/** Drawn at build time, so the browser gets no KaTeX script. A mistake in the LaTeX stops the build. */
function draw(tex: string) {
	return katex.renderToString(tex, {
		displayMode: true,
		// \mathord keeps the space around an operator outside the marked box.
		macros: { "\\at": "\\mathord{\\htmlData{beat=#1}{#2}}" },
		trust: ({ command }) => command === "\\htmlData",
		strict: (code) => (code === "htmlExtension" ? "ignore" : "error"),
	});
}

/** Equations explained one step at a time. The terms with attention invert, and their note shows below. */
export function MathSteps({ tex, steps }: MathStepsProps) {
	return (
		<div className="code">
			<div className="math">{tex.map((t) => <div key={t} dangerouslySetInnerHTML={{ __html: draw(t) }} />)}</div>
			<ol className="dg-steps code-notes">{steps.map((note, i) => <li key={note} data-beat={i + 1}>{note}</li>)}</ol>
		</div>
	);
}
