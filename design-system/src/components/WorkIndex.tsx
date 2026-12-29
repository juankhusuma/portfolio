import { type ReactNode, useEffect, useRef, useState } from "react";
import PixelTransition from "../vendor/react-bits/PixelTransition";
import { Res } from "./Res";
import { type Work, WorkLink, WorkNote } from "./WorkCard";

/**
 * Names first; the preview sits beside them. Narrow screens have no pointer,
 * so each row carries its own image there. Pass a WorkPreview as the child.
 */
export function WorkIndex({ works, children }: { works: Work[]; children?: ReactNode }) {
	return (
		<div className="index">
			<ul>
				{works.map((work) => (
					<li key={work.name} data-reveal="rise">
						<WorkLink work={work} className="index-row">
							<img src={work.image} alt="" width={1200} height={675} loading="lazy" />
							<h2><Res>{work.name}</Res></h2>
							<WorkNote work={work} />
						</WorkLink>
					</li>
				))}
			</ul>
			{children}
		</div>
	);
}

/** Pointing at or tabbing to a name in the surrounding `.index` swaps the image through a mosaic. */
export function WorkPreview({ works }: { works: Work[] }) {
	const root = useRef<HTMLDivElement>(null);
	const [index, setIndex] = useState(0);
	const [layers, setLayers] = useState({ items: [works[0], works[0]], front: 0 });

	useEffect(() => {
		const list = root.current?.closest(".index")?.querySelector("ul");
		if (!list) return;
		const pick = (event: Event) => {
			const row = (event.target as Element).closest("li");
			if (row) setIndex([...list.children].indexOf(row));
		};
		list.addEventListener("pointerover", pick);
		list.addEventListener("focusin", pick);
		return () => {
			list.removeEventListener("pointerover", pick);
			list.removeEventListener("focusin", pick);
		};
	}, []);

	useEffect(() => {
		const rows = root.current?.closest(".index")?.querySelectorAll(".index-row") ?? [];
		rows.forEach((row, i) => row.toggleAttribute("data-active", i === index));
		setLayers((now) => {
			if (now.items[now.front] === works[index]) return now;
			const front = 1 - now.front;
			return { items: now.items.map((w, i) => (i === front ? works[index] : w)), front };
		});
	}, [index, works]);

	return (
		<div className="index-preview" aria-hidden="true" ref={root}>
			<PixelTransition
				active={layers.front === 1}
				aspectRatio="16 / 9"
				gridSize={16}
				pattern="random"
				mosaic={0}
				pixelColor="var(--mark)"
				animationStepDuration={0.4}
				firstContent={<img src={layers.items[0].image} alt="" />}
				secondContent={<img src={layers.items[1].image} alt="" />}
			/>
			<p>{works[index].tags.join(", ")}</p>
		</div>
	);
}
