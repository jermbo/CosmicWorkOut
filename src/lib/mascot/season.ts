/*
 * Seasonal Mascot nudges (v1.14.0, US-073). On an open, what does the star do: invite you
 * to Year wrap (December), to Year audit (January), give the usual morning wave, or
 * nothing. Pure: tested in season.test.ts. The flags live in seasonFlags.ts.
 */
import { shouldWelcome } from './lines.ts';

export type SeasonKind = 'wrap' | 'audit';

/** The flows that a season points at: December has the wrap, January the audit. */
export type Season = { kind: SeasonKind; year: number };

/** What the star does on an open. */
export type OpenAction =
	| { action: 'wrapNudge'; year: number; advanceWelcome: true }
	| { action: 'auditNudge'; year: number; advanceWelcome: true }
	| { action: 'morning'; advanceWelcome: true }
	| { action: 'none'; advanceWelcome: false };

export type OpenInput = {
	/** Today, as `YYYY-MM-DD`. */
	today: string;
	/** The date of the last welcome on this device (`STORAGE_KEYS.lastWelcome`). */
	lastWelcome: string | null;
	/** The year whose Year wrap was opened in its window (`STORAGE_KEYS.wrapOpened`). */
	wrapOpened: string | null;
	/** The year whose Year audit was opened in its window (`STORAGE_KEYS.auditOpened`). */
	auditOpened: string | null;
	/** The Mascot motion switch. Off keeps the nudge's bubble but never the morning wave. */
	motion: boolean;
};

/** The season that `today` falls in: 1–31 December (wrap) or 1–31 January (audit). */
export function seasonOf(today: string): Season | null {
	const month = today.slice(5, 7);
	const year = Number(today.slice(0, 4));
	if (!Number.isInteger(year)) return null;
	if (month === '12') return { kind: 'wrap', year };
	if (month === '01') return { kind: 'audit', year };
	return null;
}

/**
 * Opening `kind` for `year` on `today` counts for the season only inside its window and
 * for the year it points at: wrap for the ending year in December, audit for the new year
 * in January. Another year, or the audit in December, does not.
 */
export function countsForSeason(kind: SeasonKind, year: number, today: string): boolean {
	const season = seasonOf(today);
	return season !== null && season.kind === kind && season.year === year;
}

/**
 * The star's move on an open (US-073 1c, 2c, 3). In a season whose flow you have not
 * opened, the nudge plays on every open and replaces the morning wave, and the welcome
 * date advances. Otherwise it is the usual first-open-of-the-day wave (needs motion on),
 * or nothing. Motion off still gets the nudge: the bubble and a still pose.
 */
export function openAction(input: OpenInput): OpenAction {
	const season = seasonOf(input.today);
	if (season) {
		const opened = season.kind === 'wrap' ? input.wrapOpened : input.auditOpened;
		if (opened !== String(season.year)) {
			return season.kind === 'wrap'
				? { action: 'wrapNudge', year: season.year, advanceWelcome: true }
				: { action: 'auditNudge', year: season.year, advanceWelcome: true };
		}
	}
	if (input.motion && shouldWelcome(input.lastWelcome, input.today)) {
		return { action: 'morning', advanceWelcome: true };
	}
	return { action: 'none', advanceWelcome: false };
}

/** The speech bubble of a nudge (US-073 1a, 2a). */
export function nudgeLine(kind: SeasonKind, year: number): string {
	return kind === 'wrap'
		? `Your ${year} is ready. Tap for Year wrap.`
		: `${year} is here. Tap for Year audit.`;
}
