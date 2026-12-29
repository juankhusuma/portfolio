import { useEffect, useRef } from "react";
import { useTheme } from "../lib/useTheme";
import { type MarkOptions, mountMark } from "./mark";

/**
 * A word drawn at four resolutions at once: blocks on the left, curves on the
 * right. The sharp zone follows the pointer. Decorative; pair it with real text.
 * The data attributes let a page without React start the same drawing.
 */
export function ResolutionMark({ text, maxHeight = 0.6, interactive = true }: MarkOptions) {
	const ref = useRef<HTMLCanvasElement>(null);
	const theme = useTheme();
	useEffect(() => mountMark(ref.current!, { text, maxHeight, interactive }), [text, maxHeight, interactive, theme]);
	return (
		<div className="mark" aria-hidden="true">
			<canvas ref={ref} data-mark={text} data-mark-height={maxHeight} data-mark-still={interactive ? undefined : ""} />
		</div>
	);
}
