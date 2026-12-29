import { linkProps } from "./Button";

export interface Experience { dates: string; role: string; company: string; url?: string; highlights: string[] }

export function Timeline({ items }: { items: Experience[] }) {
	return (
		<ol className="timeline">
			{items.map((item) => (
				<li key={item.dates} data-reveal="rise">
					<p>{item.dates}</p>
					<div>
						<h3>{item.role}</h3>
						<p className="timeline-company prose">{item.url ? <a {...linkProps(item.url)}>{item.company}</a> : item.company}</p>
						<ul>{item.highlights.map((h) => <li key={h}>{h}</li>)}</ul>
					</div>
				</li>
			))}
		</ol>
	);
}
