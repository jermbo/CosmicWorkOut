// The overload rule (US-076). A wrong rule suggests weight too soon, and a user feels
// that only as a hard session, so each case of the story is pinned here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { suggestOverload, topOfRange } from './overload.ts';

const sets = (weight: number | string, ...reps: number[]) => reps.map((r) => ({ weight, reps: r }));

test('every set at the top of the range, at one weight, earns one step more', () => {
	assert.deepEqual(
		suggestOverload({
			lastSets: sets(40, 12, 12, 12),
			plannedSets: 3,
			target: '8-12',
			unit: 'lb',
			step: 5,
		}),
		{ weight: 45, reps: 12 },
	);
});

test('one set short of the top earns nothing', () => {
	assert.equal(
		suggestOverload({
			lastSets: sets(40, 12, 12, 11),
			plannedSets: 3,
			target: '8-12',
			unit: 'lb',
			step: 5,
		}),
		null,
	);
});

test('a plain target uses its number as the top', () => {
	assert.deepEqual(
		suggestOverload({
			lastSets: sets(225, 5, 5, 5),
			plannedSets: 3,
			target: '5',
			unit: 'lb',
			step: 5,
		}),
		{ weight: 230, reps: 5 },
	);
});

test('mixed weights earn nothing', () => {
	assert.equal(
		suggestOverload({
			lastSets: [
				{ weight: 40, reps: 12 },
				{ weight: 45, reps: 12 },
				{ weight: 40, reps: 12 },
			],
			plannedSets: 3,
			target: '8-12',
			unit: 'kg',
			step: 2.5,
		}),
		null,
	);
});

test('fewer sets logged than planned earn nothing', () => {
	assert.equal(
		suggestOverload({
			lastSets: sets(40, 12, 12),
			plannedSets: 3,
			target: '8-12',
			unit: 'lb',
			step: 5,
		}),
		null,
	);
});

test('bodyweight, band, and timed items earn nothing', () => {
	const base = { lastSets: sets(0, 15, 15, 15), plannedSets: 3, target: '8-15', step: 5 };
	assert.equal(suggestOverload({ ...base, unit: 'bodyweight' }), null);
	assert.equal(suggestOverload({ ...base, unit: 'band' }), null);
	assert.equal(
		suggestOverload({
			lastSets: sets(20, 30, 30, 30),
			plannedSets: 3,
			target: '30 s',
			unit: 'lb',
			step: 5,
		}),
		null,
	);
});

test('the top of a range', () => {
	assert.equal(topOfRange('8-12'), 12);
	assert.equal(topOfRange('5'), 5);
	assert.equal(topOfRange('8-12 ea'), 12);
	assert.equal(topOfRange('30 s'), null);
});
