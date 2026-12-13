// Pure-function tests for the backup/restore payload path. No framework — runs on
// Node's built-in test runner with type stripping: `npm test`.
//
// This is the one failure in the app the user cannot recover from: a bad restore
// clears live IndexedDB and there is no server copy. Everything here guards the
// checks that run *before* `clearWorkoutData()`.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	BACKUP_FORMAT,
	BACKUP_LOCAL_KEYS,
	BACKUP_VERSION,
	BackupValidationError,
	DATED_STORES,
	DB_STORES,
	MAX_BACKUP_BYTES,
	UPSERT_STORES,
	WINDOW_LOCAL_KEYS,
	assertBackupSize,
	assertCountsMatch,
	assertStoresAreArrays,
	assertWindowRecords,
	dropLegacyBaselines,
	expectedCounts,
	fillActivityTypes,
	localEntriesOf,
	parseBackup,
	restoreWarnings,
	scopeEnvelope,
	scopeOf,
	toPlainEnvelope,
} from './backupPayload.ts';
import type { BackupEnvelope } from './backupPayload.ts';
import { APP_NAME } from '../app.ts';
import { STORAGE_KEYS } from '../storageKeys.ts';
import type { ActivityLog, Habit, Item, Session } from './types.ts';

const item: Item = {
	id: 'ex-bench',
	disciplineId: 'strength',
	name: 'Bench Press',
	cue: 'Elbows tucked',
	section: 'exercises',
	metric: 'setsReps',
	muscles: 'Chest, Triceps',
	cat: 'Chest',
	unit: 'lb',
	defaultSets: 3,
	defaultReps: '8-10',
	isBuiltIn: true,
};

const session: Session = {
	id: 's-1',
	disciplineId: 'strength',
	date: '2026-09-01',
	routineId: 'r-a',
	programId: 'p-1',
	startedAt: '2026-09-01T10:00:00.000Z',
	finishedAt: '2026-09-01T10:45:00.000Z',
	durationSeconds: 2700,
	totalVolume: 4500,
	totalSets: 9,
	items: [
		{
			itemId: 'ex-bench',
			sets: [{ setNumber: 1, weight: 135, reps: 8, completedAt: '2026-09-01T10:10:00.000Z' }],
		},
	],
};

const habit: Habit = {
	id: 'h-water',
	name: 'Water',
	unit: 'glasses',
	type: 'count',
	dailyGoal: 8,
	active: true,
	sortOrder: 0,
	createdAt: '2026-08-01T00:00:00.000Z',
};

/**
 * A hand-edited, truncated or foreign file reaches the restore path as arbitrary
 * JSON, so the malformed cases below are built as plain values and widened once.
 */
function asEnvelope(value: unknown): BackupEnvelope {
	return value as BackupEnvelope;
}

function envelope(overrides: Partial<BackupEnvelope> = {}): BackupEnvelope {
	return {
		format: BACKUP_FORMAT,
		version: BACKUP_VERSION,
		exportedAt: '2026-09-19T12:00:00.000Z',
		db: {
			items: [item],
			programs: [],
			sessions: [session],
			itemLastUsed: [{ itemId: 'ex-bench', weight: 135, reps: 8 }],
			activities: [],
			habits: [habit],
			habitLogs: [{ id: 'h-water:2026-09-01', habitId: 'h-water', date: '2026-09-01', value: 6 }],
			healthReadings: [],
			goalPlans: [],
			baselines: [],
			baselineLogs: [],
			yearAudits: [],
		},
		localStorage: {
			[STORAGE_KEYS.prefs]: { theme: 'dark' },
			[STORAGE_KEYS.activeProgramIds]: ['p-1'],
		},
		...overrides,
	};
}

// ── Store registry ────────────────────────────────────────────────────

test('transient localStorage keys are not backed up', () => {
	const keys: readonly string[] = BACKUP_LOCAL_KEYS;
	assert.ok(!keys.includes(STORAGE_KEYS.activeSession));
	assert.ok(!keys.includes(STORAGE_KEYS.habitDay));
});

// ── parseBackup ───────────────────────────────────────────────────────

test('rejects a file that is not JSON', () => {
	assert.throws(() => parseBackup('not json at all'), {
		name: 'Error',
		message: 'This file is not valid JSON.',
	});
	assert.throws(() => parseBackup('not json at all'), BackupValidationError);
});

test('rejects JSON that is not an object', () => {
	for (const text of ['null', '42', '"a string"', '[1, 2, 3]']) {
		assert.throws(() => parseBackup(text), BackupValidationError, `accepted ${text}`);
	}
});

test('rejects a JSON file from another app', () => {
	const foreign = JSON.stringify({ format: 'some-other-app', version: 1, db: {} });
	assert.throws(() => parseBackup(foreign), {
		message: `This file is not a ${APP_NAME} backup.`,
	});
});

test('rejects a backup with no version', () => {
	const noVersion = JSON.stringify({ ...envelope(), version: undefined });
	assert.throws(() => parseBackup(noVersion), {
		message: 'This backup is missing a version and cannot be restored.',
	});
});

test('rejects a backup from a newer app version', () => {
	const future = JSON.stringify(envelope({ version: BACKUP_VERSION + 1 }));
	assert.throws(() => parseBackup(future), {
		message: 'This backup was made by a newer version of the app. Please update first.',
	});
});

test('rejects a backup with no db', () => {
	for (const db of [undefined, null, 'nope']) {
		const text = JSON.stringify({ ...envelope(), db });
		assert.throws(() => parseBackup(text), {
			message: 'This backup is missing its data and cannot be restored.',
		});
	}
});

test('accepts a pre-v1.9.0 backup with no goal plans or baselines', () => {
	const old = envelope();
	delete old.db.goalPlans;
	delete old.db.baselines;
	delete old.db.baselineLogs;

	const parsed = parseBackup(JSON.stringify(old));
	const counts = expectedCounts(parsed);
	assert.equal(counts.goalPlans, 0);
	assert.equal(counts.baselines, 0);
	assert.equal(counts.baselineLogs, 0);
	assert.equal(counts.sessions, 1);
});

test('drops v1.9.0-shaped baselines and their logs, keeps everything else', () => {
	const old = envelope();
	old.db.baselines = [
		{
			id: 'b1',
			name: 'Walking',
			direction: 'up',
			metrics: [{ id: 'm1', label: 'minutes', target: 30 }],
			sortOrder: 0,
			active: true,
			createdAt: '2026-01-01T00:00:00.000Z',
		},
	] as unknown as typeof old.db.baselines;
	old.db.baselineLogs = [
		{ id: 'l1', baselineId: 'b1', date: '2026-01-02', recordedAt: '', values: { m1: 30 } },
	];

	assert.equal(dropLegacyBaselines(old), true);
	const counts = expectedCounts(old);
	assert.equal(counts.baselines, 0);
	assert.equal(counts.baselineLogs, 0);
	assert.equal(counts.sessions, 1);
});

test('keeps v1.10.0-shaped baselines', () => {
	const current = envelope();
	current.db.baselines = [
		{
			id: 'b1',
			name: 'Daily 10',
			metrics: [{ id: 'm1', name: 'Pushups', measure: 'count', baseline: 10, label: 'reps' }],
			sortOrder: 0,
			active: true,
			createdAt: '2026-01-01T00:00:00.000Z',
		},
	];
	assert.equal(dropLegacyBaselines(current), false);
	assert.equal(expectedCounts(current).baselines, 1);
});

// ── Counts ────────────────────────────────────────────────────────────

test('a short write is caught and names the store and phase', () => {
	const expected = expectedCounts(envelope());
	const actual = { ...expected, sessions: 0 };
	assert.throws(() => assertCountsMatch(expected, actual, 'staging'), {
		message: 'Restore staging count mismatch for "sessions": expected 1, got 0.',
	});
});

test('an over-write is caught too — leftover rows mean the store was not cleared', () => {
	const expected = expectedCounts(envelope());
	const actual = { ...expected, items: 2 };
	assert.throws(() => assertCountsMatch(expected, actual, 'live'), {
		message: 'Restore live count mismatch for "items": expected 1, got 2.',
	});
});

// ── Payload preflight (runs before live data is cleared) ──────────────

test('a store that is not an array is rejected before anything is written', () => {
	const valid = envelope();
	const broken = asEnvelope({ ...valid, db: { ...valid.db, sessions: { id: 's-1' } } });
	assert.throws(() => assertStoresAreArrays(broken), {
		message: 'This backup\'s "sessions" data is malformed and cannot be restored.',
	});
	assert.throws(() => assertStoresAreArrays(broken), BackupValidationError);
});

test('absent optional stores are not treated as malformed', () => {
	const old = envelope();
	delete old.db.goalPlans;
	assert.doesNotThrow(() => assertStoresAreArrays(old));
});

test('a null store is rejected — null is not an array', () => {
	const valid = envelope();
	const broken = asEnvelope({ ...valid, db: { ...valid.db, baselines: null } });
	assert.throws(() => assertStoresAreArrays(broken), BackupValidationError);
});

test('toPlainEnvelope strips proxies so IndexedDB can structured-clone the payload', () => {
	const live = envelope();
	// Stand-in for a Svelte $state proxy, which structuredClone throws on.
	const proxied: BackupEnvelope = {
		...live,
		db: { ...live.db, items: new Proxy(live.db.items, {}) },
	};
	assert.throws(() => structuredClone(proxied.db));

	const plain = toPlainEnvelope(proxied);
	assert.doesNotThrow(() => structuredClone(plain.db));
	assert.deepEqual(expectedCounts(plain), expectedCounts(live));
	assert.equal(plain.db.items[0].name, 'Bench Press');
});

test('localStorage entries survive, and a missing or malformed map yields none', () => {
	assert.deepEqual(localEntriesOf(envelope()), {
		[STORAGE_KEYS.prefs]: { theme: 'dark' },
		[STORAGE_KEYS.activeProgramIds]: ['p-1'],
	});

	for (const bad of [undefined, null, 'nope', ['a']]) {
		const broken = asEnvelope({ ...envelope(), localStorage: bad });
		assert.deepEqual(localEntriesOf(broken), {}, `mishandled ${JSON.stringify(bad)}`);
	}
});

// ── End to end ────────────────────────────────────────────────────────

test('export → file → restore preserves every row', () => {
	const exported = envelope();
	const onDisk = JSON.stringify(exported);

	const parsed = parseBackup(onDisk);
	assertStoresAreArrays(parsed);
	const plain = toPlainEnvelope(parsed);

	assertCountsMatch(expectedCounts(exported), expectedCounts(plain), 'live');
	assert.deepEqual(plain.db, exported.db);
	assert.deepEqual(localEntriesOf(plain), exported.localStorage);
});

test('assertBackupSize accepts files up to the cap and rejects anything larger', () => {
	assert.doesNotThrow(() => assertBackupSize(0));
	assert.doesNotThrow(() => assertBackupSize(MAX_BACKUP_BYTES));
	assert.throws(() => assertBackupSize(MAX_BACKUP_BYTES + 1), BackupValidationError);
});

// ── QR backup scopes (US-057 / US-058) ────────────────────────────────

const customItem: Item = { ...item, id: 'ex-custom', name: 'My Press', isBuiltIn: false };

function sessionOn(date: string): Session {
	return { ...session, id: `s-${date}`, date };
}

function windowFixture(): BackupEnvelope {
	const env = envelope();
	env.db.items = [item, customItem];
	env.db.sessions = [sessionOn('2026-07-01'), sessionOn('2026-08-12'), sessionOn('2026-09-01')];
	env.db.habitLogs = [
		{ id: 'h-water:2026-08-11', habitId: 'h-water', date: '2026-08-11', value: 3 },
		{ id: 'h-water:2026-08-20', habitId: 'h-water', date: '2026-08-20', value: 6 },
	];
	return env;
}

test('scopeEnvelope keeps only dated records inside the window, inclusive', () => {
	const scope = { kind: 'window', from: '2026-08-12', to: '2026-09-01' } as const;
	const win = scopeEnvelope(windowFixture(), scope);
	assert.deepEqual(
		win.db.sessions.map((s) => s.date),
		['2026-08-12', '2026-09-01'],
	);
	assert.deepEqual(
		win.db.habitLogs.map((l) => l.date),
		['2026-08-20'],
	);
	assert.deepEqual(win.db.habits, [habit], 'definitions always go');
	assert.equal(win.db.itemLastUsed.length, 1, 'weight memory always goes');
	assert.deepEqual(win.scope, scope);
});

test('scopeEnvelope leaves prefs out of a window and keeps the active plan', () => {
	const win = scopeEnvelope(windowFixture(), {
		kind: 'window',
		from: '2026-08-12',
		to: '2026-09-01',
	});
	assert.ok(!(STORAGE_KEYS.prefs in win.localStorage));
	assert.deepEqual(win.localStorage[STORAGE_KEYS.activeProgramIds], ['p-1']);
	for (const key of Object.keys(win.localStorage)) {
		assert.ok((WINDOW_LOCAL_KEYS as readonly string[]).includes(key));
	}
});

test('scopeOf treats a missing scope as full (every file backup)', () => {
	assert.deepEqual(scopeOf(envelope()), { kind: 'full' });
});

test('scopeOf accepts a well-formed window', () => {
	const env = envelope({ scope: { kind: 'window', from: '2026-08-12', to: '2026-10-24' } });
	assert.deepEqual(scopeOf(env), { kind: 'window', from: '2026-08-12', to: '2026-10-24' });
});

test('scopeOf rejects malformed or backwards windows', () => {
	for (const scope of [
		{ kind: 'window', from: '2026-10-24', to: '2026-08-12' },
		{ kind: 'window', from: 'yesterday', to: '2026-08-12' },
		{ kind: 'window', from: '2026-08-12' },
		{ kind: 'partial' },
		'window',
	]) {
		assert.throws(
			() => scopeOf(asEnvelope({ ...envelope(), scope })),
			BackupValidationError,
			JSON.stringify(scope),
		);
	}
});

test('assertWindowRecords rejects a dated record outside the window', () => {
	const env = windowFixture();
	assert.throws(() => assertWindowRecords(env, '2026-08-12', '2026-09-01'), BackupValidationError);
	const win = scopeEnvelope(env, { kind: 'window', from: '2026-08-12', to: '2026-09-01' });
	assert.doesNotThrow(() => assertWindowRecords(win, '2026-08-12', '2026-09-01'));
});

test('assertWindowRecords rejects a dated record with no date', () => {
	const env = asEnvelope({
		...envelope(),
		db: { ...envelope().db, sessions: [{ ...session, date: undefined }] },
	});
	assert.throws(() => assertWindowRecords(env, '2026-01-01', '2026-12-31'), BackupValidationError);
});

test('dated stores and upsert stores cover every backed-up store exactly once', () => {
	const all = [...DATED_STORES, ...UPSERT_STORES].sort();
	assert.deepEqual(all, [...DB_STORES].sort());
});

// ── Year audits (US-072) ──────────────────────────────────────────────

const keptAudits = [
	{ year: 2025, keptAt: '2025-12-30T09:00:00.000Z' },
	{ year: 2026, keptAt: '2026-12-20T09:00:00.000Z' },
] as unknown as NonNullable<BackupEnvelope['db']['yearAudits']>;

test('kept Year audits round-trip through the file payload', () => {
	const exported = envelope({ db: { ...envelope().db, yearAudits: keptAudits } });
	const parsed = parseBackup(JSON.stringify(exported));
	assertStoresAreArrays(parsed);
	const plain = toPlainEnvelope(parsed);
	assert.deepEqual(plain.db.yearAudits, keptAudits);
	assert.equal(expectedCounts(plain).yearAudits, 2);
	assert.deepEqual(restoreWarnings(plain), []);
});

test('a QR Everything backup carries kept Year audits; a window carries them too', () => {
	const full = envelope({ db: { ...envelope().db, yearAudits: keptAudits } });
	assert.deepEqual(scopeEnvelope(full, { kind: 'full' }).db.yearAudits, keptAudits);
	const win = scopeEnvelope(full, { kind: 'window', from: '2026-01-01', to: '2026-01-02' });
	assert.deepEqual(win.db.yearAudits, keptAudits);
});

test('a v1.13.0 backup with no Year audit store parses, counts none, and warns it removes any', () => {
	const old = envelope();
	delete old.db.yearAudits;
	const parsed = parseBackup(JSON.stringify(old));
	assert.doesNotThrow(() => assertStoresAreArrays(parsed));
	assert.equal(expectedCounts(parsed).yearAudits, 0);
	assert.match(restoreWarnings(parsed).join(' '), /kept Year audits/);
});

// ── Activity types (US-062) ───────────────────────────────────────────

function oldMowing(id: string, customType: string): ActivityLog {
	return {
		id,
		date: '2026-09-06',
		typeId: '',
		type: 'Other',
		customType,
		durationMinutes: 60,
		intensity: 'Moderate',
		createdAt: `2026-09-06T0${id}:00:00.000Z`,
	};
}

test('a list of activity types round-trips through the payload', () => {
	const types = [
		{ id: 'activity-type-stretching', name: 'Stretching', createdAt: '2026-11-01' },
		{ id: 'm', name: 'Mowing', hidden: true, createdAt: '2026-11-01' },
	];
	const activities: ActivityLog[] = [{ ...oldMowing('1', 'Mowing'), typeId: 'm' }];
	const parsed = parseBackup(
		JSON.stringify(envelope({ db: { ...envelope().db, activities, activityTypes: types } })),
	);
	assert.equal(
		fillActivityTypes(parsed, () => 'new', '2026-11-16'),
		false,
	);
	assert.deepEqual(parsed.db.activityTypes, types);
	assert.deepEqual(parsed.db.activities, activities);
});

test('a backup with no list gets one built from its activities', () => {
	const env = envelope({
		db: { ...envelope().db, activities: [oldMowing('1', 'Mowing'), oldMowing('2', 'mowing ')] },
	});
	let n = 0;
	assert.equal(
		fillActivityTypes(env, () => `t${++n}`, '2026-11-16'),
		true,
	);
	assert.deepEqual(
		env.db.activityTypes?.map((t) => t.name),
		['Stretching', 'Cardio', 'Mowing'],
	);
	assert.deepEqual(
		env.db.activities.map((a) => a.typeId),
		['t1', 't1'],
	);
});

test('a backup with no list does not warn that activity types are removed', () => {
	const env = envelope();
	assert.deepEqual(restoreWarnings(env), []);
});
