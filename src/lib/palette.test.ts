// The app's colors come from the CSS tokens in app.css, through tokens.generated.ts. These
// tests fail when the generated file is out of date, so a token edit can't go unnoticed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { tokensSource } from '../../scripts/build-palette.ts';
import {
	ACTIVITY_PALETTE,
	BP_ZONE_COLORS,
	FIELD,
	HABIT_SWATCHES,
	MOOD_COLORS,
	PLOT,
	PROP_PALETTE,
	SERIES_EXTRA,
	STAR_PALETTE,
	TRACKER_COLORS,
} from './palette.ts';

const ROOT = join(import.meta.dirname, '..', '..');

test('tokens.generated.ts matches app.css', () => {
	const css = readFileSync(join(ROOT, 'src', 'app.css'), 'utf8');
	const committed = readFileSync(join(ROOT, 'src', 'lib', 'tokens.generated.ts'), 'utf8');
	assert.equal(committed, tokensSource(css), 'run `npm run tokens` and commit the result');
});

test('every palette color is a 6-digit hex, which SVG and canvas accept', () => {
	const values: string[] = [
		...Object.values(FIELD),
		...Object.values(PLOT),
		...Object.values(SERIES_EXTRA),
		...HABIT_SWATCHES.map((s) => s.hex),
		...Object.values(MOOD_COLORS),
		...Object.values(TRACKER_COLORS),
		...Object.values(BP_ZONE_COLORS),
		...ACTIVITY_PALETTE,
		...Object.values(STAR_PALETTE),
		...Object.values(PROP_PALETTE),
	];
	for (const value of values) assert.match(value, /^#[0-9a-f]{6}$/i, value);
});
