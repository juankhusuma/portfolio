import { hex } from "../lib/pixel";
import { useTheme } from "../lib/useTheme";
import PixelTrail from "../vendor/react-bits/PixelTrail";

/** The pointer leaves blocks behind on the page that does not exist. */
export function LostTrail() {
	useTheme();
	return (
		<div className="lost-trail" aria-hidden="true">
			<PixelTrail gridSize={24} trailSize={0.1} maxAge={500} gooeyFilter={false} decay="shrink" shine={0} glow={0} color={hex("--trail")} />
		</div>
	);
}
