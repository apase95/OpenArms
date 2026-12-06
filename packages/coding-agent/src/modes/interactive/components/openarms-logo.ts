import { backgroundAnsi, foregroundAnsi, rgbColor } from "@earendil-works/pi-tui";
import { theme } from "../theme/theme.ts";

// Crop the SVG mascot to its face, with an even frame and mirrored eyes.
const pixels = [
	"AAAAAAAAAA",
	"ABBBBBBBBA",
	"ABBEBBEBBA",
	"ABBEBBEBBA",
	"ABBBBBBBBA",
	"ACCCCCCCCA",
	"ACCCCCCCCA",
	"ACCCCCCCCA",
	"ACCCCCCCCA",
	"AAAAAAAAAA",
];

const palette = new Map([
	["A", rgbColor(234, 227, 227)],
	["B", rgbColor(23, 21, 22)],
	["C", rgbColor(75, 70, 70)],
	["E", rgbColor(241, 236, 236)],
]);

export function openArmsLogo(): string {
	const mode = theme.getColorMode();
	const reset = "\x1b[0m";
	const lines: string[] = [];
	for (let row = 0; row < pixels.length; row += 2) {
		let line = "";
		for (let col = 0; col < pixels[row].length; col++) {
			const top = palette.get(pixels[row][col]);
			const bottom = palette.get(pixels[row + 1][col]);
			if (top && bottom) line += `${foregroundAnsi(top, mode)}${backgroundAnsi(bottom, mode)}▀${reset}`;
			else if (top) line += `${foregroundAnsi(top, mode)}▀${reset}`;
			else if (bottom) line += `${foregroundAnsi(bottom, mode)}▄${reset}`;
			else line += " ";
		}
		lines.push(line.trimEnd());
	}
	return lines.join("\n");
}
