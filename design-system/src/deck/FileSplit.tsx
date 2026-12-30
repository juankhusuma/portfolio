export interface FilePart {
	/** Name of the file these lines move to. */
	file: string;
	/** Steps in which these lines have attention, before the cut. */
	at: string;
	/** Runs of lines in the original file. A line is its indent and its width, in percent. */
	runs: { from: number; lines: [indent: number, width: number][] }[];
}

export interface FileSplitProps {
	/** Says what the picture shows, for people who do not see it. */
	title: string;
	/** Name of the file that holds everything. */
	source: string;
	parts: FilePart[];
	/** A file written later. `touches` is the one existing file that gains a line for it. */
	added: { file: string; touches: string; lines: [number, number][] };
	/** One note per step. The last two are the cut and the added file. */
	steps: string[];
}

const Line = ({ at: [indent, width], row, beat }: { at: [number, number]; row?: number; beat?: string | number }) => (
	<i data-beat={beat} style={{ gridRow: row, marginLeft: `${indent}%`, width: `${width}%` }} />
);

/** One long file whose lines move into a file per job, and a new file that joins them. */
export function FileSplit({ title, source, parts, added, steps }: FileSplitProps) {
	const cut = steps.length - 1;
	return (
		<div className="code">
			<div className="split-files" role="img" aria-label={title}>
				<div className="split-file split-source">
					<b>{source}</b>
					<div>{parts.flatMap((part) => part.runs.flatMap((run) => run.lines.map((line, i) => <Line key={run.from + i} at={line} row={run.from + i} beat={part.at} />)))}</div>
				</div>
				{parts.map((part) => (
					<div key={part.file} className="split-file" data-beat={cut}>
						<b>{part.file}</b>
						<div>
							{part.runs.flatMap((run) => run.lines.map(([, width], i) => <Line key={run.from + i} at={[0, width]} />))}
							{part.file === added.touches && <Line at={[0, 64]} beat={cut + 1} />}
						</div>
					</div>
				))}
				<div className="split-file" data-beat={cut + 1}>
					<b>{added.file}</b>
					<div>{added.lines.map((line, i) => <Line key={i} at={line} />)}</div>
				</div>
			</div>
			<ol className="dg-steps code-notes">{steps.map((note, i) => <li key={note} data-beat={i + 1}>{note}</li>)}</ol>
		</div>
	);
}
