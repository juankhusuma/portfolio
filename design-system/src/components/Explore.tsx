import type { ReactNode } from "react";
import { hex } from "../lib/pixel";
import { useTheme } from "../lib/useTheme";
import PixelCard from "../vendor/react-bits/PixelCard";
import { Icon, type IconName } from "./Icon";
import { SectionTitle } from "./SectionTitle";

export interface ExploreItem { title: string; description: string; icon: IconName }

/** One full-color panel. React Bits' PixelCard lets blocks bloom from the pointer across all of it. */
export function ExplorePanel({ children }: { children?: ReactNode }) {
	useTheme();
	return (
		<PixelCard className="explore on-mark" colors={["--mark-block-3", "--mark-block-4", "--mark-block-1"].map(hex)} gap={20} pixelSize={14} shape="square" origin="pointer" glow={0} radius={0} intro={false} noFocus>
			{children}
		</PixelCard>
	);
}

/** The words on the panel. Separate, so a static page can hydrate the panel alone. */
export function ExploreBody({ title, items }: { title: string; items: ExploreItem[] }) {
	return (
		<div className="explore-body">
			<SectionTitle title={title} />
			<ul>
				{items.map((item) => (
					<li key={item.title} data-reveal="rise">
						<Icon name={item.icon} size={48} />
						<h3>{item.title}</h3>
						<p>{item.description}</p>
					</li>
				))}
			</ul>
		</div>
	);
}

export const Explore = ({ title, items }: { title: string; items: ExploreItem[] }) => <ExplorePanel><ExploreBody title={title} items={items} /></ExplorePanel>;
