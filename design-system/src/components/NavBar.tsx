import { Res } from "./Res";
import { ThemeToggle } from "./ThemeToggle";

export interface NavBarProps {
	/** The site's name, read out for the home link. */
	name: string;
	/** The short sign from the browser tab icon, always in Geist Pixel. */
	sign: string;
	items: { name: string; url: string }[];
	/** Current pathname; child paths such as /blog/x keep /blog current. */
	current: string;
}

/** Links rest in pixels and sharpen on hover; the current page stays sharp. */
export function NavBar({ name, sign, items, current }: NavBarProps) {
	return (
		<header className="nav">
			<a className="nav-brand" href="/" aria-label={`${sign} ${name}, home`} aria-current={current === "/" ? "page" : undefined}>
				{sign}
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
