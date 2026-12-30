import { useEffect, useRef, useState } from "react";
import { Button } from "./Button";
import { mountPortrait, type PortraitFocus } from "../effects/portrait";
import { hex } from "../lib/pixel";
import { useTheme } from "../lib/useTheme";
import PixelBlast from "../vendor/react-bits/PixelBlast";

export interface HeroBlastProps {
	/** A grayscale portrait. The palette is applied when it is drawn. */
	photo: { src: string; alt: string; width: number; height: number; focus: PortraitFocus };
}

/** React Bits' PixelBlast, tone on tone, with the portrait in pixels over it. One button pauses both. Click for a ripple. */
export function HeroBlast({ photo }: HeroBlastProps) {
	const canvas = useRef<HTMLCanvasElement>(null);
	const img = useRef<HTMLImageElement>(null);
	const portrait = useRef<ReturnType<typeof mountPortrait>>(null);
	useEffect(() => {
		portrait.current = mountPortrait(canvas.current!, img.current!, photo.focus);
		return () => portrait.current?.stop();
	}, [photo]);
	const [paused, setPaused] = useState(false);
	const [inView, setInView] = useState(true);
	const area = useRef<HTMLDivElement>(null);
	// The layers are fixed to the window, so the area they show through tells their height and when to stop.
	useEffect(() => {
		const box = area.current!;
		const size = new ResizeObserver(() => box.style.setProperty("--hero-h", `${box.clientHeight}px`));
		const seen = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
		size.observe(box);
		seen.observe(box);
		return () => {
			size.disconnect();
			seen.disconnect();
		};
	}, []);
	const stopped = paused || !inView;
	useEffect(() => portrait.current?.pause(stopped), [stopped]);
	useTheme();
	return (
		<>
			<div className="hero-bg" ref={area}>
				<div className="hero-blast" aria-hidden="true">
					<PixelBlast
						variant="square" pixelSize={12} color={hex("--field-block-1")} accentColor={hex("--field-block-2")} patternScale={1.6} patternDensity={0.7}
						speed={0.25} edgeFade={0} glow={0} softness={0} smoothing={0} twinkle={0} rippleIntensityScale={1.4} hoverRadius={220}
						variation={9} paused={stopped}
					/>
				</div>
				<div className="hero-photo">
					<img ref={img} src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} fetchPriority="high" />
					<canvas ref={canvas} aria-hidden="true" />
				</div>
			</div>
			<Button variant="text" iconOnly icon={paused ? "play" : "pause"} onClick={() => setPaused(!paused)}>
				{paused ? "Play background animation" : "Pause background animation"}
			</Button>
		</>
	);
}
