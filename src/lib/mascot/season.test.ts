import { test } from 'node:test';
import assert from 'node:assert/strict';
import { countsForSeason, nudgeLine, openAction, seasonOf, type OpenInput } from './season.ts';
import {
	AUDIT_OPENED_KEY,
	WRAP_OPENED_KEY,
	markSeasonOpened,
	readSeasonFlag,
} from './seasonFlags.ts';

const base: OpenInput = {
	today: '2026-12-05',
	lastWelcome: null,
	wrapOpened: null,
	auditOpened: null,
	motion: true,
};
const at = (over: Partial<OpenInput>) => openAction({ ...base, ...over });

test('5 December, wrap not opened: wrap nudge for 2026, not the morning wave', () => {
	assert.deepEqual(at({}), { action: 'wrapNudge', year: 2026, advanceWelcome: true });
});

test('wrap nudge plays on every open until opened (6 and 7 Dec, and twice in a day)', () => {
	assert.equal(at({ today: '2026-12-06', lastWelcome: '2026-12-05' }).action, 'wrapNudge');
	assert.equal(at({ today: '2026-12-07', lastWelcome: '2026-12-06' }).action, 'wrapNudge');
	assert.equal(at({ lastWelcome: '2026-12-05' }).action, 'wrapNudge');
});

test('1 and 31 December are in the window', () => {
	assert.equal(at({ today: '2026-12-01' }).action, 'wrapNudge');
	assert.equal(at({ today: '2026-12-31' }).action, 'wrapNudge');
});

test('wrap opened this season: no wrap nudge, the usual morning wave', () => {
	const opened = { wrapOpened: '2026' };
	assert.deepEqual(at({ ...opened, today: '2026-12-20', lastWelcome: '2026-12-19' }), {
		action: 'morning',
		advanceWelcome: true,
	});
	assert.deepEqual(at({ ...opened, today: '2026-12-20', lastWelcome: '2026-12-20' }), {
		action: 'none',
		advanceWelcome: false,
	});
});

test('a wrap flag from last year does not quiet this December', () => {
	assert.equal(at({ wrapOpened: '2025' }).action, 'wrapNudge');
});

test('3 January: audit nudge for 2027; the wrap flag does not matter', () => {
	assert.deepEqual(at({ today: '2027-01-03', wrapOpened: '2026' }), {
		action: 'auditNudge',
		year: 2027,
		advanceWelcome: true,
	});
});

test('audit opened this January: no audit nudge', () => {
	assert.equal(
		at({ today: '2027-01-15', auditOpened: '2027', lastWelcome: '2027-01-14' }).action,
		'morning',
	);
	assert.equal(
		at({ today: '2027-01-15', auditOpened: '2027', lastWelcome: '2027-01-15' }).action,
		'none',
	);
});

test('15 February: morning wave on the first open, then nothing', () => {
	assert.equal(at({ today: '2027-02-15', lastWelcome: '2027-02-14' }).action, 'morning');
	assert.equal(at({ today: '2027-02-15', lastWelcome: '2027-02-15' }).action, 'none');
	assert.equal(at({ today: '2027-02-15' }).action, 'morning');
});

test('motion off: the nudge is still eligible, the morning wave is not', () => {
	assert.equal(at({ motion: false }).action, 'wrapNudge');
	assert.equal(at({ motion: false, today: '2027-01-03' }).action, 'auditNudge');
	assert.deepEqual(at({ motion: false, today: '2027-02-15' }), {
		action: 'none',
		advanceWelcome: false,
	});
});

test('seasonOf: only December and January', () => {
	assert.deepEqual(seasonOf('2026-12-05'), { kind: 'wrap', year: 2026 });
	assert.deepEqual(seasonOf('2027-01-31'), { kind: 'audit', year: 2027 });
	assert.equal(seasonOf('2027-02-01'), null);
	assert.equal(seasonOf('2026-11-30'), null);
});

test('countsForSeason: the ending year in December, the new year in January', () => {
	assert.equal(countsForSeason('wrap', 2026, '2026-12-05'), true);
	assert.equal(countsForSeason('wrap', 2025, '2026-12-05'), false);
	assert.equal(countsForSeason('wrap', 2026, '2027-01-03'), false);
	assert.equal(countsForSeason('audit', 2027, '2027-01-03'), true);
	assert.equal(countsForSeason('audit', 2027, '2026-12-05'), false);
	assert.equal(countsForSeason('audit', 2026, '2027-01-03'), false);
});

test('nudgeLine names the flow and year', () => {
	assert.match(nudgeLine('wrap', 2026), /Year wrap/);
	assert.match(nudgeLine('audit', 2027), /Year audit/);
});

// ── The flags ────────────────────────────────────────────────────────

function fakeStore() {
	const m = new Map<string, string>();
	return {
		m,
		getItem: (k: string) => m.get(k) ?? null,
		setItem: (k: string, v: string) => void m.set(k, v),
	};
}

test('markSeasonOpened sets the flag only for a counting open', () => {
	const s = fakeStore();
	assert.equal(markSeasonOpened('wrap', 2025, '2026-12-05', s), false);
	assert.equal(markSeasonOpened('audit', 2027, '2026-12-05', s), false);
	assert.equal(markSeasonOpened('wrap', 2026, '2026-07-01', s), false);
	assert.equal(s.m.size, 0);
	assert.equal(markSeasonOpened('wrap', 2026, '2026-12-05', s), true);
	assert.equal(s.m.get(WRAP_OPENED_KEY), '2026');
	assert.equal(markSeasonOpened('audit', 2027, '2027-01-03', s), true);
	assert.equal(s.m.get(AUDIT_OPENED_KEY), '2027');
});

test('a marked flag quiets the nudge; blocked storage reads as unopened', () => {
	const s = fakeStore();
	markSeasonOpened('wrap', 2026, '2026-12-05', s);
	assert.equal(readSeasonFlag('wrap', s), '2026');
	assert.equal(readSeasonFlag('audit', s), null);
	assert.equal(at({ wrapOpened: readSeasonFlag('wrap', s) }).action, 'morning');
	const blocked = {
		getItem: () => {
			throw new Error('blocked');
		},
		setItem: () => {
			throw new Error('blocked');
		},
	};
	assert.equal(readSeasonFlag('wrap', blocked), null);
	assert.equal(markSeasonOpened('wrap', 2026, '2026-12-05', blocked), false);
});
