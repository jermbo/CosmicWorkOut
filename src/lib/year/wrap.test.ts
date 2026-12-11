// Pure-function tests for Year home and Year wrap (US-070).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	canOpenWrap,
	listWrapYears,
	logDates,
	longestRun,
	wrapSlides,
	type WrapInput,
	type WrapLogs,
	type WrapToggles,
} from './wrap.ts';
import type { ActivityLog, ActivityType, Habit, HabitLog, Session } from '../db/types.ts';

// ── Fixtures ─────────────────────────────────────────────────

const ON: WrapToggles = {
	practice: true,
	habits: true,
	activity: true,
	health: false,
	baselines: false,
};
const OFF: WrapToggles = {
	practice: false,
	habits: false,
	activity: false,
	health: false,
	baselines: false,
};

function session(date: string, extra: Partial<Session> = {}): Session {
	return {
		id: `s-${date}-${Math.random()}`,
		disciplineId: 'strength',
		date,
		routineId: 'r',
		programId: 'p',
		startedAt: `${date}T08:00:00`,
		finishedAt: `${date}T08:45:00`,
		durationSeconds: 2700,
		totalVolume: 5000,
		totalSets: 18,
		items: [
			{
				itemId: 'bench',
				sets: [{ setNumber: 1, weight: 135, reps: 8, completedAt: `${date}T08:10:00` }],
			},
		],
		...extra,
	};
}

const water: Habit = {
	id: 'water',
	name: 'Water',
	unit: 'cups',
	type: 'count',
	dailyGoal: 8,
	active: true,
	sortOrder: 0,
	createdAt: '',
};
const reading: Habit = { ...water, id: 'reading', name: 'Reading', dailyGoal: undefined };
const mood: Habit = { ...water, id: 'mood', name: 'Mood', type: 'mood', dailyGoal: undefined };

const hlog = (habitId: string, date: string, value: number): HabitLog => ({
	id: `${habitId}:${date}`,
	habitId,
	date,
	value,
});

const run: ActivityType = { id: 't-run', name: 'Run', createdAt: '' };
const yoga: ActivityType = { id: 't-yoga', name: 'Yoga', createdAt: '' };
const secret: ActivityType = { id: 't-secret', name: 'Secret', hidden: true, createdAt: '' };

function activity(date: string, typeId: string, minutes = 30): ActivityLog {
	return {
		id: `a-${date}-${typeId}`,
		date,
		typeId,
		durationMinutes: minutes,
		intensity: 'Easy',
		createdAt: '',
	};
}

const EMPTY: WrapLogs = {
	sessions: [],
	items: [{ id: 'bench', name: 'Bench Press', unit: 'lb' }],
	weightUnit: 'lb',
	habits: [water, reading, mood],
	habitLogs: [],
	activities: [],
	activityTypes: [run, yoga, secret],
	healthReadings: [],
	baselineLogs: [],
};

function wrap(logs: Partial<WrapLogs>, year = 2026, toggles = ON): WrapInput {
	return { ...EMPTY, ...logs, year, toggles };
}

/** n sessions on consecutive-ish days of 2026, one per 3 days so there is no streak. */
function sessionsIn(year: number, n: number): Session[] {
	return Array.from({ length: n }, (_, i) => {
		const d = new Date(year, 0, 1 + i * 3);
		const iso = `${year}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
		return session(iso);
	});
}

const kinds = (input: WrapInput) => wrapSlides(input).map((s) => s.kind);

// ── Year home: which years are listed ────────────────────────

test('canOpenWrap: past years always, the current year only in December', () => {
	assert.equal(canOpenWrap(2025, '2026-07-15'), true);
	assert.equal(canOpenWrap(2026, '2026-07-15'), false);
	assert.equal(canOpenWrap(2026, '2026-11-30'), false);
	assert.equal(canOpenWrap(2026, '2026-12-01'), true);
	assert.equal(canOpenWrap(2026, '2026-12-31'), true);
	assert.equal(canOpenWrap(2027, '2026-12-05'), false);
	assert.equal(canOpenWrap(Number.NaN, '2026-12-05'), false);
});

test('Year home on 5 December 2026 lists 2026 (AC 2a)', () => {
	assert.deepEqual(listWrapYears(['2026-03-01', '2026-06-02'], '2026-12-05'), [2026]);
});

test('Year home on 15 March 2027 lists 2026 and not 2027 (AC 2b)', () => {
	assert.deepEqual(listWrapYears(['2026-03-01', '2027-03-10'], '2027-03-15'), [2026]);
});

test('Year home on 15 July 2026 offers no wrap for 2026 (AC 4a)', () => {
	assert.deepEqual(listWrapYears(['2026-03-01', '2026-07-10'], '2026-07-15'), []);
	assert.deepEqual(listWrapYears(['2025-05-01', '2026-07-10'], '2026-07-15'), [2025]);
});

test('Year home lists years newest first, and the December year even with no logs', () => {
	assert.deepEqual(
		listWrapYears(['2023-01-01', '2025-02-02', '2024-03-03'], '2026-12-05'),
		[2026, 2025, 2024, 2023],
	);
	assert.deepEqual(listWrapYears([], '2026-12-05'), [2026]);
	assert.deepEqual(listWrapYears([], '2026-04-05'), []);
});

test('logDates ignores a tracker that is off and a habit log at 0', () => {
	const logs = {
		...EMPTY,
		sessions: [session('2026-01-01')],
		activities: [activity('2026-01-02', 't-run')],
		habitLogs: [hlog('water', '2026-01-03', 0), hlog('water', '2026-01-04', 2)],
	};
	assert.deepEqual(logDates(logs, { ...OFF, practice: true }), ['2026-01-01']);
	assert.deepEqual(logDates(logs, { ...OFF, habits: true }), ['2026-01-04']);
	assert.deepEqual(logDates(logs, OFF), []);
});

test('a mood log of 0 (Normal) counts as a log', () => {
	const logs = { ...EMPTY, habitLogs: [hlog('mood', '2026-02-01', 0)] };
	assert.deepEqual(logDates(logs, { ...OFF, habits: true }), ['2026-02-01']);
});

// ── Year wrap: thin year ─────────────────────────────────────

test('a year with no logs opens a short honest wrap', () => {
	const slides = wrapSlides(wrap({}));
	assert.deepEqual(
		slides.map((s) => s.kind),
		['hello', 'closing'],
	);
	const hello = slides[0];
	assert.equal(hello.kind === 'hello' && hello.thin, true);
	assert.equal(hello.kind === 'hello' && hello.message, 'Nothing logged in 2026.');
});

test('a thin year has no workout totals (AC 3c)', () => {
	const input = wrap({ sessions: [session('2026-05-01'), session('2026-05-02')] });
	const slides = wrapSlides(input);
	assert.deepEqual(
		slides.map((s) => s.kind),
		['hello', 'closing'],
	);
	const hello = slides[0];
	assert.equal(hello.kind === 'hello' && hello.message, 'Only 2 days logged in 2026.');
});

test('one day of logs reads "1 day", not "1 days"', () => {
	const hello = wrapSlides(wrap({ sessions: [session('2026-05-01')] }))[0];
	assert.equal(hello.kind === 'hello' && hello.message, 'Only 1 day logged in 2026.');
});

test('logs of another year do not make this year less thin', () => {
	const input = wrap({ sessions: sessionsIn(2025, 20) });
	assert.deepEqual(kinds(input), ['hello', 'closing']);
});

// ── Year wrap: workout only ──────────────────────────────────

test('workout only: Hello, Workouts, Biggest lift, a weekly streak, closing', () => {
	const input = wrap({ sessions: sessionsIn(2026, 6) }, 2026, { ...OFF, practice: true });
	const slides = wrapSlides(input);
	assert.deepEqual(
		slides.map((s) => s.kind),
		['hello', 'workouts', 'highlight', 'streak', 'closing'],
	);
	const workouts = slides[1];
	assert.deepEqual(workouts, { kind: 'workouts', sessions: 6, minutes: 270, sets: 108 });
	// One session every 3 days: 6 sessions cover 3 ISO weeks in a row.
	assert.deepEqual(slides[3], {
		kind: 'streak',
		tracker: 'practice',
		label: 'Workout',
		count: 3,
		unit: 'week',
	});
});

test('the workout count goes from 40 to 41 when another session is logged (AC 3d)', () => {
	const forty = sessionsIn(2026, 40);
	const count = (sessions: Session[]) => {
		const slide = wrapSlides(wrap({ sessions })).find((s) => s.kind === 'workouts');
		return slide?.kind === 'workouts' ? slide.sessions : -1;
	};
	assert.equal(count(forty), 40);
	assert.equal(count([...forty, session('2026-12-20')]), 41);
});

test('workouts of another year do not count', () => {
	const slide = wrapSlides(
		wrap({ sessions: [...sessionsIn(2026, 4), ...sessionsIn(2025, 9)] }),
	).find((s) => s.kind === 'workouts');
	assert.equal(slide?.kind === 'workouts' && slide.sessions, 4);
});

test('workout off: no workout slides although sessions exist', () => {
	const input = wrap(
		{ sessions: sessionsIn(2026, 6), habitLogs: [hlog('water', '2026-02-01', 8)] },
		2026,
		{ ...OFF, practice: false, habits: true },
	);
	// Only one logged day for the trackers that are on: thin.
	assert.deepEqual(kinds(input), ['hello', 'closing']);
});

// ── Year wrap: the lift or volume highlight ──────────────────

test('the highlight is the heaviest set, ties to more reps', () => {
	const sessions = [
		session('2026-01-01'),
		session('2026-01-04', {
			items: [
				{
					itemId: 'bench',
					sets: [
						{ setNumber: 1, weight: 185, reps: 3, completedAt: '' },
						{ setNumber: 2, weight: 185, reps: 5, completedAt: '' },
					],
				},
			],
		}),
		session('2026-01-07'),
	];
	const slide = wrapSlides(wrap({ sessions })).find((s) => s.kind === 'highlight');
	assert.deepEqual(slide?.kind === 'highlight' && slide.highlight, {
		type: 'lift',
		name: 'Bench Press',
		weight: 185,
		unit: 'lb',
		reps: 5,
		date: '2026-01-04',
	});
});

test('with no weighted set the highlight is the biggest session volume', () => {
	const bodyweight = (date: string, volume: number) =>
		session(date, {
			totalVolume: volume,
			items: [
				{
					itemId: 'bench',
					sets: [{ setNumber: 1, weight: 0, reps: 10, completedAt: '' }],
				},
			],
		});
	const sessions = [
		bodyweight('2026-01-01', 900),
		bodyweight('2026-01-04', 2400),
		bodyweight('2026-01-07', 1200),
	];
	const slide = wrapSlides(wrap({ sessions })).find((s) => s.kind === 'highlight');
	assert.deepEqual(slide?.kind === 'highlight' && slide.highlight, {
		type: 'volume',
		volume: 2400,
		date: '2026-01-04',
	});
});

test('with no weight and no volume there is no highlight slide', () => {
	const flat = (date: string) =>
		session(date, {
			totalVolume: 0,
			items: [{ itemId: 'bench', sets: [{ setNumber: 1, weight: 0, reps: 10, completedAt: '' }] }],
		});
	const input = wrap({ sessions: [flat('2026-01-01'), flat('2026-01-04'), flat('2026-01-07')] });
	assert.equal(kinds(input).includes('highlight'), false);
});

// ── Year wrap: all trackers on ───────────────────────────────

function everything(): WrapInput {
	const habitLogs: HabitLog[] = [];
	for (let day = 1; day <= 10; day++) {
		const date = `2026-03-${String(day).padStart(2, '0')}`;
		habitLogs.push(hlog('water', date, day % 2 === 0 ? 8 : 3));
		habitLogs.push(hlog('reading', date, 20));
		habitLogs.push(hlog('mood', date, 3));
	}
	return wrap({
		sessions: sessionsIn(2026, 12),
		habitLogs,
		activities: [
			activity('2026-04-01', 't-run'),
			activity('2026-04-05', 't-run', 45),
			activity('2026-04-09', 't-yoga'),
			activity('2026-04-12', 't-secret'),
		],
	});
}

test('all trackers on with data: every slide, in order (AC 3a)', () => {
	assert.deepEqual(kinds(everything()), [
		'hello',
		'workouts',
		'highlight',
		'habits',
		'activity',
		'mood',
		'closing',
	]);
});

test('the Habits slide names the habit kept most, by its daily goal', () => {
	const slide = wrapSlides(everything()).find((s) => s.kind === 'habits');
	// Reading has no goal: 10 days. Water reached 8 on 5 of 10 days.
	assert.deepEqual(slide, {
		kind: 'habits',
		daysLogged: 10,
		top: { name: 'Reading', days: 10 },
	});
});

test('the Activity slide mixes visible types and counts hidden entries in totals', () => {
	const slide = wrapSlides(everything()).find((s) => s.kind === 'activity');
	assert.deepEqual(slide, {
		kind: 'activity',
		entries: 4,
		minutes: 135,
		mix: [
			{ name: 'Run', count: 2 },
			{ name: 'Yoga', count: 1 },
		],
	});
});

test('an entry from before activity types is named from its old fields', () => {
	const old: ActivityLog = {
		id: 'old',
		date: '2026-04-01',
		typeId: '',
		type: 'Other',
		customType: 'Mowing',
		durationMinutes: 60,
		intensity: 'Hard',
		createdAt: '',
	};
	const slide = wrapSlides(wrap({ sessions: sessionsIn(2026, 4), activities: [old] })).find(
		(s) => s.kind === 'activity',
	);
	assert.deepEqual(slide?.kind === 'activity' && slide.mix, [{ name: 'Mowing', count: 1 }]);
});

test('Activity off for the look-back: no Activity mix slide (AC 3b)', () => {
	const input = { ...everything(), toggles: { ...ON, activity: false } };
	assert.equal(kinds(input).includes('activity'), false);
	assert.equal(kinds(input).includes('workouts'), true);
});

test('Habits off: no Habits or Mood slide', () => {
	const input = { ...everything(), toggles: { ...ON, habits: false } };
	const result = kinds(input);
	assert.equal(result.includes('habits'), false);
	assert.equal(result.includes('mood'), false);
});

test('Workout off: no Workouts or highlight slide', () => {
	const input = { ...everything(), toggles: { ...ON, practice: false } };
	const result = kinds(input);
	assert.equal(result.includes('workouts'), false);
	assert.equal(result.includes('highlight'), false);
});

// ── Year wrap: mood and streak ───────────────────────────────

test('the Mood slide gives the average and the most common mood', () => {
	const slide = wrapSlides(everything()).find((s) => s.kind === 'mood');
	assert.deepEqual(slide, { kind: 'mood', days: 10, average: 3, topLabel: 'Focused' });
});

test('with no mood logs the slide is a streak, when a run of two or more exists', () => {
	const habitLogs = [1, 2, 3, 4].map((d) => hlog('water', `2026-03-0${d}`, 8));
	const input = wrap({ habitLogs, sessions: sessionsIn(2026, 2) }, 2026, {
		...OFF,
		habits: true,
		practice: true,
	});
	const slide = wrapSlides(input).find((s) => s.kind === 'streak');
	assert.deepEqual(slide, {
		kind: 'streak',
		tracker: 'habits',
		label: 'Habits',
		count: 4,
		unit: 'day',
	});
});

test('with no mood and no run there is no Mood or streak slide', () => {
	const habitLogs = [1, 3, 5, 7].map((d) => hlog('water', `2026-03-0${d}`, 8));
	assert.deepEqual(kinds(wrap({ habitLogs }, 2026, { ...OFF, habits: true })), [
		'hello',
		'habits',
		'closing',
	]);
});

test('longestRun counts days and ISO weeks, across a month and a year end', () => {
	assert.equal(longestRun(['2026-01-31', '2026-02-01', '2026-02-02', '2026-02-10'], 'day'), 3);
	assert.equal(longestRun(['2025-12-31', '2026-01-01'], 'day'), 2);
	// Mondays 2026-01-05, 01-12, 01-19 are three weeks in a row; 02-02 is separate.
	assert.equal(longestRun(['2026-01-07', '2026-01-12', '2026-01-25', '2026-02-02'], 'week'), 3);
	assert.equal(longestRun([], 'day'), 0);
});

// ── Year wrap: the closing line ──────────────────────────────

test('the closing line is always last, and names the year when the wrap is full', () => {
	const slides = wrapSlides(everything());
	const last = slides[slides.length - 1];
	assert.equal(last.kind, 'closing');
	assert.equal(last.kind === 'closing' && last.thin, false);
	assert.match(last.kind === 'closing' ? last.line : '', /2026/);
});
