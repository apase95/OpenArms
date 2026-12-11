import { backgroundAnsi, foregroundAnsi, isAppleTerminalSession, rgbColor } from "@earendil-works/pi-tui";
import { theme } from "../theme/theme.ts";

// From docs/assets/OpenArms_Sigil_Colored.svg. On the reference 7×17 px
// terminal cells, 35×9 draws 245×153 px, close to the SVG's 248×154 px ink.
// Sample x = 11 + col * 7, y = 24.25 + row * 8.5, rounding the cuffs symmetrically.
const pixels = [
	".........BBBBBBBBBBBBBBBBB.........",
	".........BBBBBBBBBBBBBBBBB.........",
	".........BBBDDDDDDDDDDDBBB.........",
	".........BBBDDDDDDDDDDDBBB.........",
	"BBB......BBBDDDEDDDEDDDBBB......BBB",
	"BBB......BBBDDDEDDDEDDDBBB......BBB",
	"BB.......BBBDDDDDDDDDDDBBB.......BB",
	"BBBBB....BBBDDDDDDDDDDDBBB....BBBBB",
	"BBBBB....BBBDDDDDDDDDDDBBB....BBBBB",
	"...BBBBBBBBBGGGGGGGGGGGBBBBBBBBB...",
	"...BBBBBBBBBGGGGGGGGGGGBBBBBBBBB...",
	".........BBBGGGGGGGGGGGBBB.........",
	".........BBBGGGGGGGGGGGBBB.........",
	".........BBBBBBBBBBBBBBBBB.........",
	".........BBBBBBBBBBBBBBBBB.........",
	".........BB...BB...BB...BB.........",
	".........BB...BB...BB...BB.........",
	".........BB...BB...BB...BB.........",
];

const body = rgbColor(234, 227, 227);
const gray = rgbColor(75, 70, 70);
const palette = new Map([
	["B", body],
	["D", rgbColor(23, 21, 22)],
	["G", gray],
	["E", rgbColor(241, 236, 236)],
]);
const reset = "\x1b[0m";

/** Render at its fixed aspect ratio, or use a monogram rather than wrapping the mark. */
export function openArmsLogo(width: number): string {
	const mode = theme.getColorMode();
	if (width < pixels[0].length || isAppleTerminalSession()) {
		return width < 2 ? "O" : `${foregroundAnsi(body, mode)}O${foregroundAnsi(gray, mode)}A${reset}`;
	}

	const lines: string[] = [];
	for (let row = 0; row < pixels.length; row += 2) {
		let line = "";
		for (let col = 0; col < pixels[row].length; col++) {
			const top = palette.get(pixels[row][col]);
			const bottom = palette.get(pixels[row + 1][col]);
			if (top && bottom && top !== bottom) {
				line += `${foregroundAnsi(top, mode)}${backgroundAnsi(bottom, mode)}▀${reset}`;
			} else if (top) {
				line += `${foregroundAnsi(top, mode)}${bottom ? "█" : "▀"}${reset}`;
			} else if (bottom) {
				line += `${foregroundAnsi(bottom, mode)}▄${reset}`;
			} else {
				line += " ";
			}
		}
		lines.push(line.trimEnd());
	}
	return lines.join("\n");
}
