import type { ReactNode } from "react";
import { ResolutionMark } from "../effects/ResolutionMark";
import { linkProps } from "./Button";
import { Res } from "./Res";

export interface FooterProps { owner: string; social: { name: string; url: string }[]; children?: ReactNode }

export function Footer({ owner, social, children }: FooterProps) {
	return (
		<footer className="footer on-field" data-mark-zone>
			<h2><span className="sr-only">Let's connect</span><ResolutionMark text="Let's connect" /></h2>
			<div className="footer-row">
				<p>{children}</p>
				<ul>{social.map((s) => <li key={s.name}><a {...linkProps(s.url)}><Res>{s.name}</Res></a></li>)}</ul>
			</div>
			<p className="footer-end">© {new Date().getFullYear()} {owner}. All rights reserved.</p>
		</footer>
	);
}
