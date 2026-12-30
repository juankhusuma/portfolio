const LINES = 16;
/** First and last line of each chunk. Neighbors share one line, the overlap. */
const CHUNKS = [[0, 5], [5, 10], [10, 15]] as const;
/** Line widths in percent. A short line ends a paragraph. */
const WIDTHS = [96, 88, 94, 52, 92, 97, 86, 61, 95, 90, 98, 44, 93, 87, 96, 58];
const VECTORS = [
	["0.021", "-0.043", "0.017", "0.036", "-0.008", "0.052", "-0.031", "0.012"],
	["-0.014", "0.028", "0.049", "-0.022", "0.007", "-0.037", "0.019", "0.041"],
	["0.033", "0.006", "-0.029", "0.015", "-0.046", "0.024", "0.038", "-0.011"],
];

/** Which steps a line of the page has attention in: all when it is read, the first chunk, the overlap. */
function beats(line: number) {
	const isShared = CHUNKS.filter(([from, to]) => line >= from && line <= to).length > 1;
	return ["1", ...(line <= CHUNKS[0][1] ? ["2"] : []), ...(isShared ? ["3"] : [])].join(" ");
}

const Line = ({ n, beat }: { n: number; beat?: string }) => <i data-beat={beat} style={{ width: `${WIDTHS[n]}%` }} />;

export interface ChunkingProps {
	/** Says what the picture shows, for people who do not see it. */
	title: string;
	/** Name of the database that holds the result. */
	store: string;
	/** Notes for: read, divide, overlap, cut, embed, store. */
	steps: [string, string, string, string, string, string];
}

/** A page whose lines are cut into chunks, turned into numbers and stored as rows. */
export function Chunking({ title, store, steps }: ChunkingProps) {
	return (
		<div className="code">
			<div className="chunking" role="img" aria-label={title}>
				<b>document</b>
				<b data-beat="4">chunks</b>
				<b data-beat="5">vectors</b>
				<div className="chunking-page">
					{Array.from({ length: LINES }, (_, n) => <Line key={n} n={n} beat={beats(n)} />)}
					{CHUNKS.map(([from, to]) => <u key={from} data-beat="2" style={{ gridRow: `${from + 1} / ${to + 2}` }} />)}
				</div>
				<div className="chunking-store" data-beat="6"><span>{store}</span></div>
				{CHUNKS.map(([from, to], c) => [
					<div key={`text-${from}`} className="chunking-text" data-beat="4" style={{ gridRow: c + 2 }}>
						{Array.from({ length: to - from + 1 }, (_, k) => <Line key={k} n={from + k} />)}
					</div>,
					<div key={`vector-${from}`} className="chunking-vector" data-beat="5" style={{ gridRow: c + 2 }}>
						{VECTORS[c].map((v) => <span key={v}>{v.replace("-", "\u2212")}</span>)}
						<span>...</span>
					</div>,
				])}
			</div>
			<ol className="dg-steps code-notes">{steps.map((note, i) => <li key={note} data-beat={i + 1}>{note}</li>)}</ol>
		</div>
	);
}
