import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const subscribe = (notify: () => void) => {
	const observer = new MutationObserver(notify);
	observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
	return () => observer.disconnect();
};
const read = (): Theme => (document.documentElement.classList.contains("dark") ? "dark" : "light");

/** Follows the `dark` class on <html>, the switch the live site already uses. */
export const useTheme = () => useSyncExternalStore(subscribe, read, () => "light" as Theme);

export const setTheme = (theme: Theme) => document.documentElement.classList.toggle("dark", theme === "dark");
