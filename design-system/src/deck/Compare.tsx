export interface CompareProps {
	/** Names the table for assistive technology. */
	title: string;
	/** The things being compared. Two stay readable on a phone. */
	sides: [string, string];
	rows: { about: string; cells: [string, string] }[];
}

/** Two options next to each other, one question per row. The roles keep it a table when a phone lays it out as a grid. */
export function Compare({ title, sides, rows }: CompareProps) {
	return (
		<table className="compare" role="table" aria-label={title}>
			<thead role="rowgroup">
				<tr role="row"><td role="cell" />{sides.map((s) => <th key={s} role="columnheader" scope="col">{s}</th>)}</tr>
			</thead>
			<tbody role="rowgroup">
				{rows.map((row) => (
					<tr key={row.about} role="row">
						<th role="rowheader" scope="row">{row.about}</th>
						{row.cells.map((cell, i) => <td key={i} role="cell">{cell}</td>)}
					</tr>
				))}
			</tbody>
		</table>
	);
}
