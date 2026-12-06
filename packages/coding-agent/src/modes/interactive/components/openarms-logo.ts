import { theme } from "../theme/theme.ts";

// Terminal rendition of assets/OpenArms_Logo_Colored.svg.
const mascot = [
	"    ▄██████▄",
	" ▄  █ ▪  ▪ █  ▄",
	"  ▀██▄▄▄▄▄▄██▀",
	"    ██ ██ ██",
	"   ▀▀ ▀▀ ▀▀ ▀",
];

export function openArmsLogo(): string {
	return mascot.map((line) => theme.fg("accent", line)).join("\n");
}
