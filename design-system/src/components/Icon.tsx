import type { ComponentType, SVGProps } from "react";
import {
	ArrowDown, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Briefcase, Code, Database, Download, ExternalLink, Gamepad, Github, Globe, Home, LayoutGlyph, Mail,
	Monitor, Moon, Pause, PenSquare, Play, Rss, Search, Server, Smartphone, Sun, ToolCase, User, X,
} from "pixelarticons/react";

export const icons = {
	"arrow-down": ArrowDown, "arrow-left": ArrowLeft, "arrow-right": ArrowRight, "arrow-up": ArrowUp, "book-open": BookOpen, briefcase: Briefcase, code: Code,
	database: Database, download: Download, "external-link": ExternalLink, gamepad: Gamepad, github: Github, globe: Globe, home: Home, layout: LayoutGlyph,
	mail: Mail, monitor: Monitor, moon: Moon, pause: Pause, pen: PenSquare, play: Play, rss: Rss,
	search: Search, server: Server, smartphone: Smartphone, sun: Sun, tools: ToolCase, user: User, x: X,
} satisfies Record<string, ComponentType<SVGProps<SVGSVGElement>>>;

export type IconName = keyof typeof icons;

export interface IconProps {
	name: IconName;
	/** Pixelarticons sit on a 24px grid, so only whole multiples stay crisp. */
	size?: 24 | 48 | 72 | 96;
	/** Give a label only when the icon stands alone; otherwise it is decorative. */
	label?: string;
}

export function Icon({ name, size = 24, label }: IconProps) {
	const Glyph = icons[name];
	return (
		<Glyph
			width={size}
			height={size}
			className="px-icon"
			shapeRendering="crispEdges"
			{...(label ? { role: "img", "aria-label": label } : { "aria-hidden": true })}
		/>
	);
}
