// Pure-function tests for Year audit and Keep this (US-071).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	auditYears,
	buildSnapshot,
	canRunAudit,
	defaultGoalChoice,
	describeMetric,
	keepAudit,
	keptAuditFor,
	keptYears,
	type SnapshotInput,
	type YearAudit,
} from './audit.ts';
import type { Baseline, Habit } from '../db/types.ts';
import type { GoalPlan } from '../goalPlans/types.ts';

// ── Fixtures ─────────────────────────────────────────────────

function habit(name: string, extra: Partial<Habit> = {}): Habit {
	return {
		id: `h-${name}`,
		name,
		unit: 'glasses',
		type: 'count',
		active: true,
		sortOrder: 0,
		createdAt: '2026-01-01T00:00:00.000Z',
		...extra,
	};
}

const DAILY_10: Baseline = {
	id: 'b1',
	name: 'Daily 10',
	sortOrder: 0,
	active: true,
	createdAt: '2026-01-01T00:00:00.000Z',
	metrics: [
		{ id: 'm1', name: 'Pushups', measure: 'count', baseline: 10, label: 'reps' },
		{ id: 'm2', name: 'Walk', measure: 'duration', baseline: 10, removed: true },
	],
};

const BENCH_PLAN = {
	id: 'p1',
	name: 'Bench Goal 01',
	focusItemId: 'bench',
	goal: { weight: 225, reps: 5 },
	status: 'active',
} as unknown as GoalPlan;

function input(extra: Partial<SnapshotInput> = {}): SnapshotInput {
	return {
		year: 2027,
		keptAt: '2027-01-04T09:00:00.000Z',
		choices: {},
		habits: [habit('Water', { dailyGoal: 8 })],
		baselines: [DAILY_10],
		plan: BENCH_PLAN,
		itemNames: new Map([['bench', 'Bench Press']]),
		weightUnit: 'lb',
		...extra,
	};
}

function audit(year: number, keptAt = `${year}-01-04T09:00:00.000Z`): YearAudit {
	return buildSnapshot(input({ year, keptAt }));
}

// ── Which years ──────────────────────────────────────────────

test('Year audit runs for the current year at any time of year', () => {
	assert.equal(canRunAudit(2027, '2027-06-20'), true);
	assert.equal(canRunAudit(2027, '2027-01-02'), true);
});

test('Year audit does not run for a past or far-future year', () => {
	assert.equal(canRunAudit(2026, '2027-06-20'), false);
	assert.equal(canRunAudit(2028, '2027-06-20'), false);
	assert.equal(canRunAudit(Number.NaN, '2027-06-20'), false);
});

test('in December the year ahead is open too, newest first', () => {
	assert.deepEqual(auditYears('2026-12-05'), [2027, 2026]);
	assert.deepEqual(auditYears('2027-01-05'), [2027]);
	assert.equal(canRunAudit(2027, '2026-12-05'), true);
});

// ── Snapshot ─────────────────────────────────────────────────

test('the snapshot holds the three steps and when it was kept', () => {
	const snap = buildSnapshot(
		input({ choices: { habits: 'tweak', baselines: 'keep', goal: 'change' } }),
	);
	assert.equal(snap.year, 2027);
	assert.equal(snap.keptAt, '2027-01-04T09:00:00.000Z');
	assert.equal(snap.habits.choice, 'tweak');
	assert.deepEqual(snap.habits.items, [
		{ name: 'Water', type: 'count', unit: 'glasses', dailyGoal: 8 },
	]);
	assert.equal(snap.baselines.choice, 'keep');
	assert.equal(snap.goal.choice, 'change');
	assert.deepEqual(snap.goal.current, {
		plan: 'Bench Goal 01',
		focus: 'Bench Press',
		target: { weight: 225, reps: 5 },
		unit: 'lb',
	});
});

test('the snapshot leaves out inactive habits and baselines and removed metrics', () => {
	const snap = buildSnapshot(
		input({
			habits: [
				habit('Water'),
				habit('Reading', { active: false }),
				habit('Mood', { type: 'mood' }),
			],
			baselines: [DAILY_10, { ...DAILY_10, id: 'b2', name: 'Old', active: false }],
		}),
	);
	assert.deepEqual(
		snap.habits.items.map((h) => h.name),
		['Water'],
	);
	assert.deepEqual(
		snap.baselines.items.map((b) => b.name),
		['Daily 10'],
	);
	assert.deepEqual(snap.baselines.items[0].metrics, [
		{ name: 'Pushups', measure: 'count', baseline: 10, label: 'reps' },
	]);
});

test('a step with no choice reads as the quiet one', () => {
	const snap = buildSnapshot(input());
	assert.equal(snap.habits.choice, 'keep');
	assert.equal(snap.baselines.choice, 'keep');
	assert.equal(snap.goal.choice, 'on-track');
	const noPlan = buildSnapshot(input({ plan: null }));
	assert.equal(noPlan.goal.choice, 'set');
	assert.equal(noPlan.goal.current, null);
	assert.equal(defaultGoalChoice(null), 'set');
});

test('the snapshot does not follow later edits to the live habits', () => {
	const live = [habit('Water')];
	const snap = buildSnapshot(input({ habits: live }));
	live[0].name = 'Hydration';
	live.length = 0;
	assert.deepEqual(
		snap.habits.items.map((h) => h.name),
		['Water'],
	);
});

test('a metric reads in plain words', () => {
	assert.equal(describeMetric({ name: 'Walk', measure: 'duration', baseline: 10 }), 'Walk 10 min');
	assert.equal(
		describeMetric({ name: 'Run', measure: 'distance', baseline: 1, unit: 'mi' }),
		'Run 1 mi',
	);
	assert.equal(
		describeMetric({ name: 'Pushups', measure: 'count', baseline: 10, label: 'reps' }),
		'Pushups 10 reps',
	);
});

// ── Keep this ────────────────────────────────────────────────

test('Keep this on an empty set adds the audit', () => {
	const out = keepAudit([], audit(2027));
	assert.deepEqual(keptYears(out), [2027]);
});

test('Keep this again for the same year overwrites it: one record out', () => {
	const first = audit(2027, '2027-01-04T09:00:00.000Z');
	const second = buildSnapshot(
		input({ keptAt: '2027-03-01T10:00:00.000Z', choices: { habits: 'add' } }),
	);
	const out = keepAudit([first], second);
	assert.equal(out.length, 1);
	assert.equal(out[0].keptAt, '2027-03-01T10:00:00.000Z');
	assert.equal(out[0].habits.choice, 'add');
});

test('Keep this for a different year adds a second record, newest first', () => {
	const out = keepAudit([audit(2026)], audit(2027));
	assert.deepEqual(keptYears(out), [2027, 2026]);
	assert.equal(out.length, 2);
});

test('Keep this leaves the other years as they were and does not change its input', () => {
	const existing = [audit(2026), audit(2025)];
	const copy = JSON.stringify(existing);
	const out = keepAudit(existing, audit(2026, '2027-01-04T09:00:00.000Z'));
	assert.equal(JSON.stringify(existing), copy);
	assert.deepEqual(keptYears(out), [2026, 2025]);
	assert.deepEqual(keptAuditFor(out, 2025), existing[1]);
});

test('with no Keep this there is no record for the year', () => {
	// Leaving the flow never calls keepAudit; the kept set is what it was.
	assert.equal(keptAuditFor([audit(2026)], 2027), undefined);
});
