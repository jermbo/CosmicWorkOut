/*
 * The "opened this season" flags (US-073 4a): on this device only, never in a backup,
 * like `STORAGE_KEYS.lastWelcome`. Each holds the year whose flow was opened in its window.
 */
import { countsForSeason, type SeasonKind } from './season.ts';
import { STORAGE_KEYS } from '../storageKeys.ts';

export const WRAP_OPENED_KEY = STORAGE_KEYS.wrapOpened;
export const AUDIT_OPENED_KEY = STORAGE_KEYS.auditOpened;

type Store = Pick<Storage, 'getItem' | 'setItem'>;

const keyOf = (kind: SeasonKind) => (kind === 'wrap' ? WRAP_OPENED_KEY : AUDIT_OPENED_KEY);

function defaultStore(): Store | null {
	try {
		return typeof localStorage === 'undefined' ? null : localStorage;
	} catch {
		return null;
	}
}

/** The flag for `kind`: the year opened, or null. Blocked storage reads as unopened. */
export function readSeasonFlag(
	kind: SeasonKind,
	store: Store | null = defaultStore(),
): string | null {
	try {
		return store?.getItem(keyOf(kind)) ?? null;
	} catch {
		return null;
	}
}

/**
 * Call when Year wrap or Year audit opens for `year`. Sets the flag only when that open
 * counts for the season on `today` (US-073 1c, 2c); returns whether it did.
 */
export function markSeasonOpened(
	kind: SeasonKind,
	year: number,
	today: string,
	store: Store | null = defaultStore(),
): boolean {
	if (!countsForSeason(kind, year, today)) return false;
	try {
		store?.setItem(keyOf(kind), String(year));
		return store !== null;
	} catch {
		return false;
	}
}
