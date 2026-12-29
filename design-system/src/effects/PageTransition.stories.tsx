import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button } from "../components";
import { createPixelCurtain } from "./pixelCurtain";

interface Args { cell: number; coverMs: number; revealMs: number }
function Demo(args: Args) {
	const [count, setCount] = useState(1);
	return (
		<div style={{ display: "grid", placeItems: "center", alignContent: "center", gap: 24, height: 480 }}>
			<p style={{ font: "72px/1 var(--font-pixel)" }}>Page {count}</p>
			<Button onClick={() => void createPixelCurtain(args).run(`Page ${count + 1}`, () => setCount(count + 1))}>Next page</Button>
		</div>
	);
}

const meta = { title: "Effects/Page transition", tags: ["!autodocs"], parameters: { layout: "fullscreen" }, args: { cell: 20, coverMs: 420, revealMs: 640 }, render: (args) => <Demo {...args} /> } satisfies Meta<Args>;
export default meta;
export const Default: StoryObj<Args> = {};
