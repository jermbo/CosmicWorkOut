// Personal records (US-053). A wrong rule shows false records, and a user cannot see why
// by using the app, so the six examples of the story are pinned here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import type { Session } from '../db/types.ts';
import { findRecords, formatRecordSet, type RecordItemInfo } from './records.ts';

let n = 0;
function session(date: string, itemId: string, ...sets: [number, number][]): Session {
	n += 1;
	return {
		id: `s${n}`,
		disciplineId: 'strength',
		date,
		routineId: 'r',
		programId: 'p',
		startedAt: `${date}T10:00:00Z`,
		finishedAt: `${date}T11:00:00Z`,
		durationSeconds: 3600,
		totalVolume: 0,
		totalSets: sets.length,
		items: [
			{
				itemId,
				sets: sets.map(([weight, reps], i) => ({
					setNumber: i + 1,
					weight,
					reps,
					completedAt: `${date}T10:30:00Z`,
				})),
			},
		],
	};
}

const info = (map: Record<string, RecordItemInfo>) => (id: string) => map[id];
const weighted = info({ bench: { unit: 'lb', exerciseType: 'compound' } });

/** Records set on the newest day only, after the two-session bench history. */
const onDay = (records: ReturnType<typeof findRecords>) =>
	records.filter((r) => r.date === '2026-09-18');

const history = () => [
	session('2026-09-01', 'bench', [115, 8]),
	session('2026-09-08', 'bench', [135, 5]),
];

test('the six bench examples', () => {
	const cases: [[number, number], boolean][] = [
		[[135, 6], true],
		[[140, 3], true],
		[[130, 5], false],
		[[115, 9], true],
		[[120, 8], true],
		[[115, 8], false],
	];
	for (const [set, expected] of cases) {
		const records = onDay(
			findRecords([...history(), session('2026-09-18', 'bench', set)], weighted),
		);
		assert.equal(records.length > 0, expected, `${set[0]} × ${set[1]}`);
	}
});

test('what it beat: the same weight first, else the heaviest', () => {
	const sameWeight = onDay(
		findRecords([...history(), session('2026-09-18', 'bench', [135, 6])], weighted),
	);
	assert.deepEqual(sameWeight[0].was, { weight: 135, reps: 5 });
	const heavier = onDay(
		findRecords([...history(), session('2026-09-18', 'bench', [140, 3])], weighted),
	);
	assert.deepEqual(heavier[0].was, { weight: 135, reps: 5 });
});

test('one line per exercise per session, with its best set', () => {
	const records = onDay(
		findRecords([...history(), session('2026-09-18', 'bench', [135, 6], [140, 3])], weighted),
	);
	assert.equal(records.length, 1);
	assert.deepEqual(records[0].set, { weight: 140, reps: 3 });
});

test('a later set of the same session must beat an earlier one', () => {
	const records = onDay(
		findRecords([...history(), session('2026-09-18', 'bench', [135, 6], [135, 6])], weighted),
	);
	assert.equal(records.length, 1);
});

test('the first session of an exercise shows no record', () => {
	assert.deepEqual(findRecords([session('2026-09-01', 'bench', [200, 10])], weighted), []);
});

test('bodyweight counts reps only', () => {
	const bw = info({ pushups: { unit: 'bodyweight', exerciseType: 'compound' } });
	const base = session('2026-09-01', 'pushups', [0, 15]);
	assert.equal(findRecords([base, session('2026-09-08', 'pushups', [0, 16])], bw).length, 1);
	assert.equal(findRecords([base, session('2026-09-08', 'pushups', [0, 15])], bw).length, 0);
});

test('timed holds are left out', () => {
	const hold = info({ plank: { unit: 'bodyweight', exerciseType: 'isometric' } });
	const records = findRecords(
		[session('2026-09-01', 'plank', [0, 30]), session('2026-09-08', 'plank', [0, 60])],
		hold,
	);
	assert.deepEqual(records, []);
});

test('records are kept by exercise, so a swapped-in one has its own', () => {
	const map = info({
		'leg-press': { unit: 'lb', exerciseType: 'compound' },
		goblet: { unit: 'lb', exerciseType: 'compound' },
	});
	const records = findRecords(
		[
			session('2026-09-01', 'leg-press', [200, 10]),
			session('2026-09-02', 'goblet', [30, 10]),
			session('2026-09-09', 'goblet', [35, 10]),
		],
		map,
	);
	assert.equal(records.length, 1);
	assert.equal(records[0].itemId, 'goblet');
});

test('a record line', () => {
	assert.equal(formatRecordSet({ weight: 135, reps: 6 }, false, 'kg'), '135 kg × 6');
	assert.equal(formatRecordSet({ weight: 0, reps: 16 }, true, 'lb'), '16 reps');
});
