/*
 * The backup reminder (US-080): when the Overview asks you to back up, and the last
 * backup line in Settings › Data. The rule is pure so it can be tested; the storage
 * helpers take a store so blocked storage never throws. See
 * docs/architecture/data-and-backup.md.
 */

import { STORAGE_KEYS } from './storageKeys.ts';

export const LAST_FILE_BACKUP_KEY = STORAGE_KEYS.lastFileBackupAt;
export const REMINDER_SNOOZE_KEY = STORAGE_KEYS.backupReminderSnoozedUntil;
/** Written by Send by QR (sendPrefs.ts); read here so both kinds of backup count. */
const LAST_QR_BACKUP_KEY = STORAGE_KEYS.lastQrBackupAt;

export const REMINDER_GAPS = [7, 14, 30, 60] as const;
export type ReminderGap = (typeof REMINDER_GAPS)[number];
export const DEFAULT_REMINDER_GAP: ReminderGap = 14;
export const SNOOZE_DAYS = 7;

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Whole days from `from` to `to`, both YYYY-MM-DD. Safe across daylight-saving changes. */
export function daysBetween(from: string, to: string): number {
	const a = Date.UTC(+from.slice(0, 4), +from.slice(5, 7) - 1, +from.slice(8, 10));
	const b = Date.UTC(+to.slice(0, 4), +to.slice(5, 7) - 1, +to.slice(8, 10));
	return Math.round((b - a) / DAY_MS);
}

export type ReminderInput = {
	/** Date of the last file or QR backup, or null when this device never backed up. */
	lastBackup: string | null;
	/** Date of the oldest record on the device, or null when there is none. */
	firstRecord: string | null;
	/** Date of the newest record on the device, or null when there is none. */
	newestRecord: string | null;
	/** The card stays hidden through this date. */
	snoozedUntil: string | null;
	gapDays: number;
	today: string;
};

/**
 * Show the card when the gap has passed since the last backup (or since the first
 * record, with no backup), a record is dated after that backup, and it is not snoozed.
 * A record dated the same day as the backup counts as backed up.
 */
export function shouldShowBackupReminder(input: ReminderInput): boolean {
	const { lastBackup, firstRecord, newestRecord, snoozedUntil, gapDays, today } = input;
	if (!firstRecord || !newestRecord) return false;
	if (snoozedUntil && today <= snoozedUntil) return false;
	if (lastBackup && newestRecord <= lastBackup) return false;
	const since = lastBackup ?? firstRecord;
	return daysBetween(since, today) >= gapDays;
}

/** "Last backup: today", "Last backup: 3 days ago", or "Never backed up". */
export function lastBackupLabel(lastBackup: string | null, today: string): string {
	if (!lastBackup) return 'Never backed up';
	const days = daysBetween(lastBackup, today);
	if (days <= 0) return 'Last backup: today';
	if (days === 1) return 'Last backup: 1 day ago';
	return `Last backup: ${days} days ago`;
}

export function isReminderGap(value: unknown): value is ReminderGap {
	return REMINDER_GAPS.includes(value as ReminderGap);
}

type Store = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStore(): Store | null {
	try {
		return typeof localStorage === 'undefined' ? null : localStorage;
	} catch {
		return null;
	}
}

function readDate(store: Store | null, key: string): string | null {
	try {
		const value = store?.getItem(key)?.slice(0, 10) ?? null;
		return value && ISO_DATE.test(value) ? value : null;
	} catch {
		return null;
	}
}

/** The later of the last file export and the last QR backup sent from this device. */
export function lastBackupDate(store: Store | null = defaultStore()): string | null {
	const file = readDate(store, LAST_FILE_BACKUP_KEY);
	const qr = readDate(store, LAST_QR_BACKUP_KEY);
	if (file && qr) return file > qr ? file : qr;
	return file ?? qr;
}

export function saveLastFileBackupDate(date: string, store: Store | null = defaultStore()): void {
	try {
		store?.setItem(LAST_FILE_BACKUP_KEY, date);
	} catch {
		// Blocked storage: the reminder may show again, which is the safe side.
	}
}

export function reminderSnoozedUntil(store: Store | null = defaultStore()): string | null {
	return readDate(store, REMINDER_SNOOZE_KEY);
}

export function snoozeReminder(until: string, store: Store | null = defaultStore()): void {
	try {
		store?.setItem(REMINDER_SNOOZE_KEY, until);
	} catch {
		// Blocked storage: the card shows again next time.
	}
}
