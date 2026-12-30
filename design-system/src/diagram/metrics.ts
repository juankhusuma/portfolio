/** Advance widths of ASCII 32 to 126 in hundredths of an em: the wider of Geist Pixel and Geist 500, so a label fits in both. */
const WIDTHS = [
	38, 27, 36, 52, 65, 81, 65, 19, 38, 38, 43, 56, 21, 42, 21, 49, 67, 49, 65, 63, 68, 64, 65, 57,
	65, 65, 30, 30, 55, 54, 55, 57, 93, 69, 69, 71, 70, 61, 60, 71, 72, 28, 61, 66, 58, 89, 75, 75,
	66, 76, 68, 65, 61, 69, 69, 97, 63, 59, 68, 36, 47, 36, 44, 56, 27, 57, 61, 56, 61, 58, 41, 61,
	59, 38, 34, 61, 38, 89, 59, 59, 61, 61, 46, 54, 41, 59, 56, 83, 61, 55, 57, 42, 27, 42, 57,
];
const OTHER = 62;

/** Text width without a browser, so diagrams are laid out at build time. */
export const textWidth = (text: string, size: number) =>
	([...text].reduce((sum, c) => sum + (WIDTHS[c.charCodeAt(0) - 32] ?? OTHER), 0) * size) / 100;
