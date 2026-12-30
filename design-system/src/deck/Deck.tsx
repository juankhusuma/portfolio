import type { ReactNode } from "react";
import { Icon } from "../components/Icon";
import { CodeLines, type CodeStep } from "./CodeLines";

export interface DeckProps {
	/** Names the deck in its bar and for assistive technology. */
	title: string;
	children: ReactNode;
}

/**
 * A post told in slides. Without a script, or with reduced motion, it is a plain
 * column of sections; `mountDeck` pins it and lets scroll turn the slides.
 */
export function Deck({ title, children }: DeckProps) {
	return (
		<section className="deck" data-deck aria-label={title}>
			<div className="deck-stage">
				<div className="deck-slides">{children}</div>
				<canvas className="deck-cover" aria-hidden="true" />
				<div className="deck-bar">
					<nav className="deck-parts" aria-label="Slides" />
					<span className="deck-name" aria-hidden="true">{title}</span>
					<button type="button" className="button button-icon button-text" data-skip="-1" aria-label="Start of this part, or the part before" title="Start of this part, or the part before"><Icon name="arrow-up" /></button>
					<button type="button" className="button button-icon button-text" data-skip="1" aria-label="Skip this part" title="Skip this part"><Icon name="arrow-down" /></button>
					<button type="button" className="button button-icon button-text" data-go="-1" aria-label="Back"><Icon name="arrow-left" /></button>
					<button type="button" className="button button-icon button-text" data-go="1" aria-label="Next"><Icon name="arrow-right" /></button>
				</div>
			</div>
		</section>
	);
}

export interface SlideProps {
	id: string;
	title: string;
	/** One or two short sentences. The visual tells the rest. */
	caption?: string;
	/** "wide" puts the visual under the title, "side" beside it, "poster" makes the title the visual. */
	layout?: "wide" | "side" | "poster";
	tone?: "page" | "field" | "mark";
	children?: ReactNode;
}

export function Slide({ id, title, caption, layout = "wide", tone = "page", children }: SlideProps) {
	return (
		<section id={id} className={`slide slide-${layout}${tone === "page" ? "" : ` on-${tone}`}`} data-slide={title} data-tone={tone} aria-labelledby={`${id}-title`}>
			<div className="slide-text">
				<h3 id={`${id}-title`}>{title}</h3>
				{caption && <p>{caption}</p>}
			</div>
			{children && <div className="slide-visual">{children}</div>}
		</section>
	);
}

/** Text read one character at a time. `at` maps a character's index to the step that reads it. */
export function Tape({ text, at }: { text: string; at: Record<number, number> }) {
	return (
		<p className="tape">
			<span className="sr-only">{text}</span>
			<span aria-hidden="true">{[...text].map((c, i) => <span key={i} data-beat={at[i]}>{c}</span>)}</span>
		</p>
	);
}

/** Code explained a few lines at a time. The lines with attention invert, and their note shows below. */
export function CodeSteps({ code, steps }: { code: string; steps: CodeStep[] }) {
	return (
		<div className="code">
			<CodeLines code={code} steps={steps} />
			<ol className="dg-steps code-notes">{steps.map((s, i) => <li key={i} data-beat={i + 1}>{s.note}</li>)}</ol>
		</div>
	);
}
