// The backup reminder rule (US-080). A wrong answer means a user loses data and never
// knew to export, so every branch of the rule is pinned here.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
	daysBetween,
	lastBackupDate,
	lastBackupLabel,
	shouldShowBackupReminder,
	type ReminderInput,
} from './backupReminder.ts';
import { STORAGE_KEYS } from './storageKeys.ts';

const base: ReminderInput = {
	lastBackup: '2026-11-25',
	firstRecord: '2026-01-01',
	newestRecord: '2026-12-09',
	snoozedUntil: null,
	gapDays: 14,
	today: '2026-12-10',
};

test('shows when the gap has passed and a record came after the backup', () => {
	assert.equal(shouldShowBackupReminder(base), true); // 15 days, gap 14
});

test('hides when no record came after the last backup', () => {
	assert.equal(shouldShowBackupReminder({ ...base, newestRecord: '2026-11-20' }), false);
	// A record dated the same day as the backup counts as backed up.
	assert.equal(shouldShowBackupReminder({ ...base, newestRecord: '2026-11-25' }), false);
});

test('hides until the gap has passed', () => {
	assert.equal(shouldShowBackupReminder({ ...base, lastBackup: '2026-11-27' }), false); // 13 days
	assert.equal(shouldShowBackupReminder({ ...base, lastBackup: '2026-11-26' }), true); // 14 days
});

test('the gap setting decides: 8 days shows at 7, not at 30', () => {
	const eightDays = { ...base, lastBackup: '2026-12-02' };
	assert.equal(shouldShowBackupReminder({ ...eightDays, gapDays: 7 }), true);
	assert.equal(shouldShowBackupReminder({ ...eightDays, gapDays: 30 }), false);
});

test('with no backup, the gap counts from the first record', () => {
	const never = { ...base, lastBackup: null };
	assert.equal(shouldShowBackupReminder({ ...never, firstRecord: '2026-11-20' }), true);
	assert.equal(shouldShowBackupReminder({ ...never, firstRecord: '2026-12-01' }), false);
});

test('a device with no records never shows the card', () => {
	assert.equal(
		shouldShowBackupReminder({ ...base, lastBackup: null, firstRecord: null, newestRecord: null }),
		false,
	);
});

test('Later hides the card through the snooze date, then it returns if still due', () => {
	assert.equal(shouldShowBackupReminder({ ...base, snoozedUntil: '2026-12-10' }), false);
	assert.equal(shouldShowBackupReminder({ ...base, snoozedUntil: '2026-12-09' }), true);
});

test('a backup today hides the card at once', () => {
	assert.equal(shouldShowBackupReminder({ ...base, lastBackup: '2026-12-10' }), false);
});

test('days are counted by calendar date, across a daylight-saving change', () => {
	assert.equal(daysBetween('2026-03-01', '2026-03-15'), 14);
	assert.equal(daysBetween('2026-10-25', '2026-11-08'), 14);
});

test('the last backup line', () => {
	assert.equal(lastBackupLabel(null, '2026-12-10'), 'Never backed up');
	assert.equal(lastBackupLabel('2026-12-10', '2026-12-10'), 'Last backup: today');
	assert.equal(lastBackupLabel('2026-12-09', '2026-12-10'), 'Last backup: 1 day ago');
	assert.equal(lastBackupLabel('2026-12-07', '2026-12-10'), 'Last backup: 3 days ago');
});

test('the last backup is the later of a file export and a QR send', () => {
	const store = (values: Record<string, string>) => ({
		getItem: (k: string) => values[k] ?? null,
		setItem: () => {},
	});
	assert.equal(lastBackupDate(store({})), null);
	assert.equal(
		lastBackupDate(store({ [STORAGE_KEYS.lastFileBackupAt]: '2026-12-01T10:00:00.000Z' })),
		'2026-12-01',
	);
	assert.equal(
		lastBackupDate(
			store({
				[STORAGE_KEYS.lastFileBackupAt]: '2026-12-01',
				[STORAGE_KEYS.lastQrBackupAt]: '2026-12-05',
			}),
		),
		'2026-12-05',
	);
});
