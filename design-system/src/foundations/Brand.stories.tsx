import type { Meta, StoryObj } from "@storybook/react-vite";
import { Icon, icons, type IconName, Res } from "../components";
import { ResolutionImage } from "../effects/ResolutionImage";
import { ResolutionMark } from "../effects/ResolutionMark";
import "./brand.css";

const meta = { title: "Brand", tags: ["!autodocs"] } satisfies Meta;
export default meta;
type Story = StoryObj;

/** Type any name into the Controls panel. */
export const Wordmark: StoryObj<{ name: string }> = {
	args: { name: "juandk" },
	parameters: { layout: "fullscreen" },
	render: ({ name }) => (
		<div className="b-mark on-field" data-mark-zone><ResolutionMark text={name || " "} maxHeight={0.6} /></div>
	),
};

export const Colors: Story = {
	render: () => (
		<div className="b-colors">
			{["--field", "--mark", "--page", "--ink", "--ink-2", "--line"].map((t) => <div key={t}><i style={{ background: `var(${t})` }} /><code>{t}</code></div>)}
		</div>
	),
};

/** Hover the words: one family, two resolutions. */
export const Typography: Story = {
	render: () => (
		<div className="b-type">
			<button type="button"><Res>Rough to sharp</Res></button>
			<p style={{ font: "400 72px/1 var(--font-pixel)" }}>Geist Pixel at rest</p>
			<p style={{ font: "500 72px/1 var(--font-smooth)", letterSpacing: "-0.045em" }}>Geist with attention</p>
			<p style={{ maxWidth: "56ch" }}>Full-stack Software Engineer with expertise in backend systems, distributed architectures, and AI-powered applications.</p>
		</div>
	),
};

/** Hover to replay. */
export const ImageTreatment: Story = { render: () => <div style={{ maxWidth: 720 }}><ResolutionImage src="/assets/projects/empoweruni.jpg" alt="EmpowerU&I homepage" /></div> };

export const Icons: Story = {
	render: () => <div className="b-icons">{(Object.keys(icons) as IconName[]).map((n) => <div key={n}><Icon name={n} size={48} /><code>{n}</code></div>)}</div>,
};
