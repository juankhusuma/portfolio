import { Icon } from "./Icon";

export interface SectionTitleProps {
	/** The last word is set in Geist Pixel. */
	title: string;
	description?: string;
	/** Points at the content below, as the live site's titles do. */
	arrow?: boolean;
}

export function SectionTitle({ title, description, arrow = false }: SectionTitleProps) {
	const words = title.split(" ");
	const last = words.pop();
	return (
		<div className="title">
			<h2 data-reveal="blocks">
				{words.length > 0 && `${words.join(" ")} `}
				<em>{last}</em>
				{arrow && <Icon name="arrow-down" size={72} />}
			</h2>
			{description && <p data-reveal="rise">{description}</p>}
		</div>
	);
}
