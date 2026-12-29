import { setTheme, useTheme } from "../lib/useTheme";
import { Icon } from "./Icon";

/** Both icons ship and CSS picks one, so the right one shows before any script runs. */
export function ThemeToggle() {
	const dark = useTheme() === "dark";
	return (
		<button type="button" role="switch" aria-checked={dark} aria-label="Dark mode" data-theme-toggle className="button button-text button-icon" onClick={() => setTheme(dark ? "light" : "dark")}>
			<span className="when-light"><Icon name="sun" /></span>
			<span className="when-dark"><Icon name="moon" /></span>
		</button>
	);
}
