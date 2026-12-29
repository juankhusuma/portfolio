import type { Preview } from "@storybook/react-vite";
import { useLayoutEffect } from "react";
import "../src/styles/index.css";

const preview: Preview = {
	tags: ["autodocs"],
	parameters: {
		layout: "padded",
		backgrounds: { disable: true },
		options: {
			storySort: {
				order: ["Brand", "Components", "Effects"],
			},
		},
	},
	globalTypes: {
		theme: {
			description: "Color theme",
			toolbar: {
				title: "Theme",
				icon: "contrast",
				items: [
					{ value: "light", title: "Light" },
					{ value: "dark", title: "Dark" },
				],
				dynamicTitle: true,
			},
		},
	},
	initialGlobals: { theme: "light" },
	decorators: [
		(Story, { globals }) => {
			// Same hook the live site uses: `html.dark`.
			useLayoutEffect(() => {
				document.documentElement.classList.toggle("dark", globals.theme === "dark");
			}, [globals.theme]);
			return <Story />;
		},
	],
};

export default preview;
