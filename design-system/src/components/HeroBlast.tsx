import { useState } from "react";
import { Button } from "./Button";
import { hex } from "../lib/pixel";
import { useTheme } from "../lib/useTheme";
import PixelBlast from "../vendor/react-bits/PixelBlast";

/** React Bits' PixelBlast, tone on tone so the wordmark stays the only loud thing. Click for a ripple. */
export function HeroBlast() {
	const [paused, setPaused] = useState(false);
	useTheme();
	return (
		<>
			<div className="hero-blast" aria-hidden="true">
				<PixelBlast
					variant="square" pixelSize={12} color={hex("--field-block-1")} accentColor={hex("--field-block-2")} patternScale={1.6} patternDensity={0.7}
					speed={0.25} edgeFade={0} glow={0} softness={0} smoothing={0} twinkle={0} rippleIntensityScale={1.4} hoverRadius={220}
					variation={9} paused={paused}
				/>
			</div>
			<Button variant="text" iconOnly icon={paused ? "play" : "pause"} onClick={() => setPaused(!paused)}>
				{paused ? "Play background animation" : "Pause background animation"}
			</Button>
		</>
	);
}
