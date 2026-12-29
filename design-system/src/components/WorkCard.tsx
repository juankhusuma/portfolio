import type { ReactNode } from "react";
import { ResolutionImage } from "../effects/ResolutionImage";
import { linkProps } from "./Button";
import { Res } from "./Res";

/** Leave `url` out for a project with nothing public to open yet. */
export interface Work { name: string; description: string; tags: string[]; image: string; url?: string }

const isExternal = (url: string) => /^https?:/.test(url);

/** A link when there is somewhere to go, plain content marked "Coming Soon" when there is not. */
export function WorkLink({ work, className, children }: { work: Work; className?: string; children: ReactNode }) {
	if (!work.url) return <div className={className}>{children}</div>;
	return (
		<a className={className} {...linkProps(work.url)}>
			{children}
			{isExternal(work.url) && <span className="sr-only">(opens in a new tab)</span>}
		</a>
	);
}

export const WorkNote = ({ work }: { work: Work }) => <p>{work.description}{!work.url && <span className="soon"> Coming Soon</span>}</p>;

export function WorkCard({ work, ratio, eager }: { work: Work; ratio?: string; eager?: boolean }) {
	return (
		<WorkLink work={work} className="work">
			<ResolutionImage src={work.image} alt="" ratio={ratio} eager={eager} />
			<div className="work-text" data-reveal="rise"><h3><Res>{work.name}</Res></h3><WorkNote work={work} /></div>
		</WorkLink>
	);
}
