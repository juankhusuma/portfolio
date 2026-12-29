import react from "@vitejs/plugin-react";
import type { StorybookConfig } from "@storybook/react-vite";

const config: StorybookConfig = {
	framework: "@storybook/react-vite",
	stories: ["../src/**/*.stories.tsx"],
	addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
	// Stories use the live site's own images from /assets.
	staticDirs: ["../../public"],
	core: { disableTelemetry: true },
	viteFinal: (config) => {
		const names = (config.plugins ?? []).flat().map((p) => (p && "name" in p ? p.name : ""));
		if (!names.some((n) => n?.startsWith("vite:react"))) config.plugins = [...(config.plugins ?? []), react()];
		return config;
	},
};

export default config;
