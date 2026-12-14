/**
 * The app's colors for code: charts, the habit picker, and the Mascot. Every value is a
 * token from src/app.css, read through COLOR_TOKENS (generated into tokens.generated.ts).
 * To change a color, edit its token in app.css, then run `npm run tokens`. Dev and build
 * run it for you.
 *
 * Not here: the icon and install colors (static/manifest.webmanifest, src/app.html, and
 * the icon background in scripts/build-icons.ts). Those are static files or a build script.
 */
import { COLOR_TOKENS } from './tokens.generated.ts';

/** The domain fields (Training, Habit, Base, Health) and the other named colors. */
export const FIELD = {
	train: COLOR_TOKENS['--field-train'],
	habit: COLOR_TOKENS['--field-habit'],
	base: COLOR_TOKENS['--field-base'],
	health: COLOR_TOKENS['--field-health'],
	active: COLOR_TOKENS['--field-active'],
	red: COLOR_TOKENS['--color-red'],
	paper: COLOR_TOKENS['--color-paper'],
} as const;

/** Chart plot colors: the grid, the ink outline, and the empty and neutral heat cells. */
export const PLOT = {
	grid: COLOR_TOKENS['--chart-grid'],
	outline: COLOR_TOKENS['--color-ink'],
	heatEmpty: COLOR_TOKENS['--color-surface-3'],
	heatNeutral: COLOR_TOKENS['--color-border'],
} as const;

/** Extra series colors, beyond the fields. */
export const SERIES_EXTRA = {
	amber: COLOR_TOKENS['--chart-amber'],
	pink: COLOR_TOKENS['--chart-pink'],
} as const;

/** Preset swatches offered in the habit color picker, in the order defaults are handed out. */
export const HABIT_SWATCHES = [
	{ hex: COLOR_TOKENS['--swatch-sky'], name: 'Sky' },
	{ hex: COLOR_TOKENS['--swatch-amber'], name: 'Amber' },
	{ hex: COLOR_TOKENS['--swatch-lavender'], name: 'Lavender' },
	{ hex: COLOR_TOKENS['--swatch-mint'], name: 'Mint' },
	{ hex: COLOR_TOKENS['--swatch-pink'], name: 'Pink' },
	{ hex: COLOR_TOKENS['--swatch-lime'], name: 'Lime' },
	{ hex: COLOR_TOKENS['--swatch-indigo'], name: 'Indigo' },
	{ hex: COLOR_TOKENS['--swatch-orange'], name: 'Orange' },
	{ hex: COLOR_TOKENS['--swatch-teal'], name: 'Teal' },
	{ hex: COLOR_TOKENS['--swatch-orchid'], name: 'Orchid' },
	{ hex: COLOR_TOKENS['--swatch-yellow'], name: 'Yellow' },
	{ hex: COLOR_TOKENS['--swatch-slate'], name: 'Slate' },
] as const;

/** Mood's colors for a good day and a bad day. */
export const MOOD_COLORS = {
	good: COLOR_TOKENS['--swatch-mint'],
	bad: COLOR_TOKENS['--swatch-orange'],
} as const;

/** Colors for Insights' mood and habit chart series. */
export const TRACKER_COLORS = {
	mood: COLOR_TOKENS['--swatch-orchid'],
	coffee: COLOR_TOKENS['--swatch-amber'],
	water: COLOR_TOKENS['--swatch-sky'],
} as const;

/** Blood-pressure zone colors, from normal to severe. */
export const BP_ZONE_COLORS = {
	normal: FIELD.active,
	elevated: FIELD.health,
	stage1: SERIES_EXTRA.amber,
	stage2: FIELD.red,
	severe: COLOR_TOKENS['--chart-severe'],
} as const;

/** The activity chart's palette, in the order activities are given colors. */
export const ACTIVITY_PALETTE = [
	COLOR_TOKENS['--swatch-sky'],
	COLOR_TOKENS['--swatch-lime'],
	COLOR_TOKENS['--swatch-pink'],
	COLOR_TOKENS['--swatch-amber'],
	COLOR_TOKENS['--swatch-indigo'],
	COLOR_TOKENS['--chart-vermilion'],
	COLOR_TOKENS['--swatch-mint'],
	COLOR_TOKENS['--swatch-lavender'],
	COLOR_TOKENS['--chart-green'],
	COLOR_TOKENS['--swatch-orange'],
	COLOR_TOKENS['--swatch-orchid'],
	COLOR_TOKENS['--swatch-slate'],
] as const;

/** The star's own pixel colors. X is the star yellow, the `--field-health` token. */
export const STAR_PALETTE = {
	X: COLOR_TOKENS['--field-health'],
	H: COLOR_TOKENS['--star-highlight'],
	S: COLOR_TOKENS['--star-shade'],
	K: COLOR_TOKENS['--star-back'],
	E: COLOR_TOKENS['--color-ink'],
	W: COLOR_TOKENS['--star-shine'],
	C: COLOR_TOKENS['--star-blush'],
} as const;

/** The colors of the props the star carries (the Mascot's pixel props). */
export const PROP_PALETTE = {
	I: COLOR_TOKENS['--prop-ink'],
	G: COLOR_TOKENS['--prop-grey'],
	L: COLOR_TOKENS['--prop-light'],
	P: COLOR_TOKENS['--prop-plum'],
	F: COLOR_TOKENS['--prop-slate'],
	O: COLOR_TOKENS['--prop-orange'],
	T: COLOR_TOKENS['--prop-cream'],
	R: COLOR_TOKENS['--prop-red'],
} as const;
