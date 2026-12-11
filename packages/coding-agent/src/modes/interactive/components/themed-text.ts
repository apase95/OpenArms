import { Text } from "@earendil-works/pi-tui";

/**
 * Text whose content applies theme colors. Plain `Text` keeps the colors its string was built with, so
 * a theme change, or the system theme receiving the terminal's colors, would leave it stale. This
 * rebuilds the string from `build` after invalidation or a change in available width.
 *
 * At a fixed width, snapshot changing data before creating the component, or call `invalidate()`
 * after changing state that `build` reads.
 */
export class ThemedText extends Text {
	private readonly build: (width: number) => string;
	private builtWidth: number | undefined;

	constructor(build: (width: number) => string, paddingX = 1, paddingY = 1) {
		super("", paddingX, paddingY);
		this.build = build;
	}

	override invalidate(): void {
		super.invalidate();
		this.builtWidth = undefined;
	}

	override render(width: number): readonly string[] {
		if (this.builtWidth !== width) {
			this.builtWidth = width;
			this.setText(this.build(width));
		}
		return super.render(width);
	}
}
