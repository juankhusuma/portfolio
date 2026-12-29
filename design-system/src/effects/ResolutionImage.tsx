import { useEffect, useRef } from "react";
import { mountImage } from "./image";

export interface ResolutionImageProps {
	src: string;
	alt: string;
	/** CSS aspect ratio, e.g. "16 / 9". */
	ratio?: string;
	/** Above the fold: load right away. */
	eager?: boolean;
}

/** Arrives as a mosaic and doubles its resolution until it is the real image. Replays on hover. */
export function ResolutionImage({ src, alt, ratio = "16 / 9", eager = false }: ResolutionImageProps) {
	const root = useRef<HTMLSpanElement>(null);
	useEffect(() => mountImage(root.current!), [src]);

	return (
		<span className="res-image" ref={root} style={{ aspectRatio: ratio }}>
			<img src={src} alt={alt} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} />
			<canvas hidden aria-hidden="true" />
		</span>
	);
}
