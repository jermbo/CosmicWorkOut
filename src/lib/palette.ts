/**
 * The app's colors that code uses. This file is the one place to change them.
 *
 * Not here, on purpose:
 * - `src/app.css`: the CSS design tokens. CSS can't import TypeScript, so its `--color-*` and
 *   `--field-*` values must match the `FIELD` values below by hand. Keep them in step.
 * - `static/manifest.webmanifest`, `src/app.html`, and `scripts/build-icons.ts`: the icon and
 *   install colors, which are static files or a build script.
 *
 * Values are hex or oklch strings, used as-is by SVG, canvas, and inline styles.
 */

/** The four domain fields (Training, Habit, Base, Health) and the other named colors. */
export const FIELD = {
	train: '#4ebdf7',
	habit: '#f8907f',
	base: '#be9df7',
	health: '#eed059',
	active: '#5aca94',
	red: '#ff6557',
	paper: '#f2f0ea',
} as const;

/** Chart plot colors: the grid, the ink outline, and the empty and neutral heat cells. */
export const PLOT = {
	grid: '#262625',
	outline: '#0a0a0a',
	heatEmpty: '#1c1c1b',
	heatNeutral: '#3a3936',
} as const;

/** Extra series colors, beyond the fields. */
export const SERIES_EXTRA = {
	amber: '#e5a14b',
	pink: '#e88fcb',
} as const;

/** Preset swatches offered in the habit color picker, in the order defaults are handed out. */
export const HABIT_SWATCHES = [
	{ hex: '#60c6ff', name: 'Sky' },
	{ hex: '#f59e0b', name: 'Amber' },
	{ hex: '#b286fd', name: 'Lavender' },
	{ hex: '#34d399', name: 'Mint' },
	{ hex: '#f472b6', name: 'Pink' },
	{ hex: '#b2f042', name: 'Lime' },
	{ hex: '#818cf8', name: 'Indigo' },
	{ hex: '#fb923c', name: 'Orange' },
	{ hex: '#2dd4bf', name: 'Teal' },
	{ hex: '#e879f9', name: 'Orchid' },
	{ hex: '#facc15', name: 'Yellow' },
	{ hex: '#94a3b8', name: 'Slate' },
] as const;

/** Mood's colors for a good day and a bad day. */
export const MOOD_COLORS = {
	good: '#34d399',
	bad: '#fb923c',
} as const;

/** Colors for Insights' mood and habit chart series. */
export const TRACKER_COLORS = {
	mood: '#e879f9',
	coffee: '#f59e0b',
	water: '#60c6ff',
} as const;

/** Blood-pressure zone colors, from normal to severe. */
export const BP_ZONE_COLORS = {
	normal: FIELD.active,
	elevated: FIELD.health,
	stage1: SERIES_EXTRA.amber,
	stage2: FIELD.red,
	severe: '#e8458b',
} as const;

/** The activity chart's palette, in the order activities are given colors. */
export const ACTIVITY_PALETTE = [
	'#60c6ff',
	'#b2f042',
	'#f472b6',
	'#f59e0b',
	'#818cf8',
	'#e55733',
	'#34d399',
	'#b286fd',
	'#4ade80',
	'#fb923c',
	'#e879f9',
	'#94a3b8',
] as const;

/** The star's own pixel colors (`--field-health` for the star yellow). Read by the Mascot and the icons. */
export const STAR_PALETTE = {
	X: 'oklch(0.86 0.14 95)',
	H: '#fff8d0',
	S: 'oklch(0.72 0.15 75)',
	K: 'oklch(0.62 0.13 70)',
	E: '#0a0a0a',
	W: '#ffffff',
	C: 'oklch(0.76 0.13 30)',
} as const;

/** The colors of the props the star carries (the Mascot's pixel props). */
export const PROP_PALETTE = {
	I: '#1f222b',
	G: '#8a93a3',
	L: '#f4f6f9',
	P: 'oklch(0.45 0.13 25)',
	F: '#3a3f4b',
	O: 'oklch(0.72 0.17 55)',
	T: '#fbfaf5',
	R: 'oklch(0.6 0.2 25)',
} as const;
