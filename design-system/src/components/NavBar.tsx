import { ResolutionMark } from "../effects/ResolutionMark";
import { Res } from "./Res";
import { ThemeToggle } from "./ThemeToggle";

export interface NavBarProps {
	/** The name, drawn as the wordmark. */
	name: string;
	items: { name: string; url: string }[];
	/** Current pathname; child paths such as /blog/x keep /blog current. */
	current: string;
}

/** Links rest in pixels and sharpen on hover; the current page stays sharp. */
export function NavBar({ name, items, current }: NavBarProps) {
	return (
		<header className="nav">
			<a className="nav-brand" href="/" aria-label={`${name}, home`} aria-current={current === "/" ? "page" : undefined}>
				<ResolutionMark text={name} interactive={false} />
			</a>
			<nav aria-label="Main">
				{items.map((item) => (
					<a key={item.url} href={item.url} aria-current={current.startsWith(item.url) ? "page" : undefined}><Res>{item.name}</Res></a>
				))}
			</nav>
			<ThemeToggle />
		</header>
	);
}
