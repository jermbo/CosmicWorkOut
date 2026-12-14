/**
 * Every localStorage and sessionStorage key the app uses. This file is the only place the
 * names are written. Code imports `STORAGE_KEYS` and never types a `cwout:` string.
 *
 * Each key is either backed up (see `BACKUP_LOCAL_KEYS` in `db/backupPayload.ts`) or listed
 * as device-only (`DEVICE_ONLY_KEYS` there). `backupCoverage.test.ts` fails when a key is in
 * neither list, or when a `cwout:` string appears outside this file.
 */
export const STORAGE_KEYS = {
	/** Preferences (`cwout:prefs`). Backed up. */
	prefs: 'cwout:prefs',
	/** The ids of the active plans. Backed up. */
	activeProgramIds: 'cwout:activeProgramIds',
	/** The last activity type used. Backed up. */
	lastActivityType: 'cwout:lastActivityType',
	/** In-progress workout, for crash recovery on this device only. */
	activeSession: 'cwout:activeSession',
	/** Vestigial; rewritten on load. */
	habitDay: 'cwout:habitDay',
	/** Legacy single active program, replaced by `activeProgramIds`. */
	activeProgramId: 'cwout:activeProgramId',
	/** When this device last sent a QR backup. */
	lastQrBackupAt: 'cwout:lastQrBackupAt',
	/** When this device last exported a backup file (US-080). */
	lastFileBackupAt: 'cwout:lastFileBackupAt',
	/** The backup reminder stays hidden through this date (US-080). */
	backupReminderSnoozedUntil: 'cwout:backupReminderSnoozedUntil',
	/** This device's QR density and speed. */
	qrSendOptions: 'cwout:qrSendOptions',
	/** sessionStorage flag for one toast after a reload. */
	qrReceived: 'cwout:qrReceived',
	/** The date the Mascot last welcomed you on this device (US-067). */
	lastWelcome: 'cwout:lastWelcome',
	/** The year whose Year wrap you opened in its December nudge window (US-073). */
	wrapOpened: 'cwout:wrapOpened',
	/** The year whose Year audit you opened in its January nudge window (US-073). */
	auditOpened: 'cwout:auditOpened',
	/** This device has shown the "Before you start" training note. */
	trainingNoteSeen: 'cwout:trainingNoteSeen',
} as const;
