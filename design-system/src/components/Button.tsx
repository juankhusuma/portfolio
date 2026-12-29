import { Icon, type IconName } from "./Icon";
import { Res } from "./Res";

export interface ButtonProps {
	children: string;
	variant?: "solid" | "text";
	icon?: IconName;
	/** Shows only the icon; children become the accessible name. */
	iconOnly?: boolean;
	/** Renders a link instead of a button. */
	href?: string;
	disabled?: boolean;
	onClick?: () => void;
}

/** Other sites and files (a PDF, the feed) open in a new tab; pages stay in this one. */
export const linkProps = (href: string) => (/^https?:|^\/.*\.\w+$/.test(href) ? { href, target: "_blank", rel: "noreferrer" } : { href });

export function Button({ children, variant = "solid", icon, iconOnly = false, href, disabled, onClick }: ButtonProps) {
	const className = `button button-${variant}${iconOnly ? " button-icon" : ""}`;
	const content = (
		<>
			{icon && <Icon name={icon} />}
			{iconOnly ? <span className="sr-only">{children}</span> : <Res>{children}</Res>}
		</>
	);
	if (href && !disabled) return <a className={className} {...linkProps(href)} onClick={onClick}>{content}</a>;
	return <button type="button" className={className} disabled={disabled} onClick={onClick}>{content}</button>;
}
