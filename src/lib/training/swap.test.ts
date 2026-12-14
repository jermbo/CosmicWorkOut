// Exercise swap (US-077). A wrong list sends a beginner to an advanced lift, and that is
// hard to notice by using the app.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Item, Program } from '../db/types.ts';
import { applySwapToPlan, recordSwap, similarItems } from './swap.ts';

function item(
	id: string,
	name: string,
	cat: Item['cat'],
	exerciseType: Item['exerciseType'],
	difficulty: Item['difficulty'],
): Item {
	return {
		id,
		name,
		cat,
		exerciseType,
		difficulty,
		disciplineId: 'strength',
		cue: '',
		section: 'exercises',
		metric: 'setsReps',
		isBuiltIn: true,
	};
}

const legPress = item('leg-press', 'Leg Press', 'Legs', 'compound', 'beginner');
const library = [
	legPress,
	item('squat', 'Squat', 'Legs', 'compound', 'intermediate'),
	item('goblet', 'Goblet Squat', 'Legs', 'compound', 'beginner'),
	item('leg-curl', 'Leg Curl', 'Legs', 'isolation', 'beginner'),
	item('pistol', 'Pistol Squat', 'Legs', 'compound', 'advanced'),
	item('bench', 'Bench Press', 'Chest', 'compound', 'beginner'),
];

test('same body part and kind of lift, easiest first', () => {
	assert.deepEqual(
		similarItems(legPress, library).map((i) => i.id),
		['goblet', 'squat', 'pistol'],
	);
});

test('the rest of the session is left out, so no exercise shows twice', () => {
	assert.deepEqual(
		similarItems(legPress, library, new Set(['goblet'])).map((i) => i.id),
		['squat', 'pistol'],
	);
});

test('an item with no body part or kind has no matches', () => {
	assert.deepEqual(similarItems({ ...legPress, cat: undefined }, library), []);
});

test('a swap of a swap keeps the planned exercise; swapping back drops it', () => {
	let swaps = recordSwap([], 'leg-press', 'goblet');
	assert.deepEqual(swaps, [{ fromItemId: 'leg-press', toItemId: 'goblet' }]);
	swaps = recordSwap(swaps, 'goblet', 'squat');
	assert.deepEqual(swaps, [{ fromItemId: 'leg-press', toItemId: 'squat' }]);
	assert.deepEqual(recordSwap(swaps, 'squat', 'leg-press'), []);
});

function plan(): Program {
	const routine = (week: number) => ({
		id: `p-w${week}-a`,
		disciplineId: 'strength',
		name: 'Day A',
		sections: [{ key: 'exercises', items: [{ itemId: 'leg-press', sets: 3, reps: '8-12' }] }],
	});
	return {
		id: 'p',
		disciplineId: 'strength',
		name: 'Plan',
		description: '',
		durationWeeks: 3,
		daysPerWeek: 1,
		weeks: [1, 2, 3].map((n) => ({ weekNumber: n, routines: [routine(n)] })),
		createdAt: '',
		isBuiltIn: false,
	};
}

test('rest of the plan changes this week and later, keeping sets and reps', () => {
	const updated = applySwapToPlan(plan(), 'p-w2-a', {
		fromItemId: 'leg-press',
		toItemId: 'goblet',
	});
	assert.ok(updated);
	const ids = updated.weeks.map((w) => w.routines[0].sections[0].items[0]);
	assert.deepEqual(ids, [
		{ itemId: 'leg-press', sets: 3, reps: '8-12' },
		{ itemId: 'goblet', sets: 3, reps: '8-12' },
		{ itemId: 'goblet', sets: 3, reps: '8-12' },
	]);
});

test('a plan without the exercise is left alone', () => {
	assert.equal(
		applySwapToPlan(plan(), 'p-w1-a', { fromItemId: 'bench', toItemId: 'goblet' }),
		null,
	);
});
