/*
 * Year home and Year wrap (v1.14.0, US-070). Pure: the logs, the toggles, and a calendar
 * year go in; the ordered slide list comes out. No stores, no DOM, nothing stored — the
 * wrap is built again each time it opens. Tested in wrap.test.ts.
 */
import type {
	ActivityLog,
	ActivityType,
	BaselineLog,
	Habit,
	HabitLog,
	HealthReading,
	Item,
	Session,
} from '../db/types.ts';
import { MOOD_SCALE } from '../db/types.ts';
import { legacyTypeName } from '../activityTypes.ts';
import { addDays } from '../date.ts';
import { mondayOf } from '../insights/logic.ts';
import { STREAK_TRACKERS, type StreakTracker, type StreakUnit } from '../streak.ts';

/** A year with fewer days of logs than this is thin: Hello and the closing line only. */
export const THIN_YEAR_DAYS = 3;

export type WrapToggles = {
	practice: boolean;
	habits: boolean;
	activity: boolean;
	health: boolean;
	baselines: boolean;
};

/** Every log the wrap reads. Records of a tracker that is off are ignored. */
export type WrapLogs = {
	sessions: readonly Session[];
	/** The exercises, to name the biggest lift. */
	items: readonly Pick<Item, 'id' | 'name' | 'unit'>[];
	weightUnit: 'lb' | 'kg';
	habits: readonly Habit[];
	habitLogs: readonly HabitLog[];
	activities: readonly ActivityLog[];
	activityTypes: readonly ActivityType[];
	healthReadings: readonly Pick<HealthReading, 'date'>[];
	baselineLogs: readonly Pick<BaselineLog, 'date'>[];
};

export type WrapInput = WrapLogs & { year: number; toggles: WrapToggles };

export type LiftHighlight = {
	type: 'lift';
	name: string;
	weight: number;
	unit: 'lb' | 'kg';
	reps: number;
	date: string;
};

export type VolumeHighlight = { type: 'volume'; volume: number; date: string };

export type WrapSlide =
	| { kind: 'hello'; year: number; activeDays: number; thin: boolean; message: string }
	| { kind: 'workouts'; sessions: number; minutes: number; sets: number }
	| { kind: 'highlight'; highlight: LiftHighlight | VolumeHighlight }
	| { kind: 'habits'; daysLogged: number; top: { name: string; days: number } | null }
	| {
			kind: 'activity';
			entries: number;
			minutes: number;
			mix: { name: string; count: number }[];
	  }
	| { kind: 'mood'; days: number; average: number; topLabel: string }
	| { kind: 'streak'; tracker: StreakTracker; label: string; count: number; unit: StreakUnit }
	| { kind: 'closing'; thin: boolean; line: string };

export type WrapSlideKind = WrapSlide['kind'];

// ── Which logs count ─────────────────────────────────────────

function inYear(date: string, year: number): boolean {
	return date.startsWith(`${year}-`);
}

/** A habit log counts when it has a value; Mood counts at any value, 0 included. */
function countsAsHabitLog(log: HabitLog, moodIds: ReadonlySet<string>): boolean {
	return moodIds.has(log.habitId) || log.value > 0;
}

function moodHabitIds(habits: readonly Habit[]): Set<string> {
	return new Set(habits.filter((h) => h.type === 'mood').map((h) => h.id));
}

/** The dates of every record of the trackers that are on, across all years. */
export function logDates(logs: WrapLogs, toggles: WrapToggles): string[] {
	const dates: string[] = [];
	if (toggles.practice) for (const s of logs.sessions) dates.push(s.date);
	if (toggles.habits) {
		const moodIds = moodHabitIds(logs.habits);
		for (const l of logs.habitLogs) if (countsAsHabitLog(l, moodIds)) dates.push(l.date);
	}
	if (toggles.activity) for (const a of logs.activities) dates.push(a.date);
	if (toggles.health) for (const r of logs.healthReadings) dates.push(r.date);
	if (toggles.baselines) for (const l of logs.baselineLogs) dates.push(l.date);
	return dates;
}

// ── Year home: which years are listed ────────────────────────

/** True from 1 to 31 December: the year is ending (US-070 2a). */
function isDecember(today: string): boolean {
	return today.slice(5, 7) === '12';
}

/**
 * Whether Year wrap may open for a year: any past year, and the current year only in
 * December. A future year, or the current year before December, is not offered — there
 * is no mid-year wrap (US-070 4a).
 */
export function canOpenWrap(year: number, today: string): boolean {
	const current = Number(today.slice(0, 4));
	if (!Number.isInteger(year)) return false;
	if (year < current) return true;
	return year === current && isDecember(today);
}

/**
 * The years that Year home lists, newest first: each past year with any log, and the
 * current year when today is in December (US-070 2a).
 */
export function listWrapYears(dates: Iterable<string>, today: string): number[] {
	const years = new Set<number>();
	for (const date of dates) {
		const year = Number(date.slice(0, 4));
		if (canOpenWrap(year, today) && year < Number(today.slice(0, 4))) years.add(year);
	}
	const current = Number(today.slice(0, 4));
	if (isDecember(today)) years.add(current);
	return [...years].sort((a, b) => b - a);
}

// ── Pieces of the wrap ───────────────────────────────────────

function uniqueDays(dates: Iterable<string>): string[] {
	return [...new Set(dates)].sort();
}

function plural(n: number, word: string): string {
	return `${n} ${word}${n === 1 ? '' : 's'}`;
}

function helloSlide(year: number, activeDays: number, thin: boolean): WrapSlide {
	let message: string;
	if (activeDays === 0) message = `Nothing logged in ${year}.`;
	else if (thin) message = `Only ${plural(activeDays, 'day')} logged in ${year}.`;
	else message = `You logged on ${plural(activeDays, 'day')} in ${year}.`;
	return { kind: 'hello', year, activeDays, thin, message };
}

function closingSlide(year: number, thin: boolean): WrapSlide {
	return {
		kind: 'closing',
		thin,
		line: thin
			? 'That is all there is so far. Log a little and it grows.'
			: `That's your ${year}. Thanks for showing up.`,
	};
}

function workoutsSlide(sessions: readonly Session[]): WrapSlide | null {
	if (sessions.length === 0) return null;
	const seconds = sessions.reduce((sum, s) => sum + (s.durationSeconds || 0), 0);
	const sets = sessions.reduce((sum, s) => sum + (s.totalSets || 0), 0);
	return { kind: 'workouts', sessions: sessions.length, minutes: Math.round(seconds / 60), sets };
}

/** The heaviest set of the year; else the session with the biggest volume; else nothing. */
function highlightSlide(
	sessions: readonly Session[],
	items: WrapLogs['items'],
	weightUnit: 'lb' | 'kg',
): WrapSlide | null {
	const itemById = new Map(items.map((i) => [i.id, i]));
	let best: LiftHighlight | null = null;
	for (const session of sessions) {
		for (const logged of session.items) {
			if (logged.skipped) continue;
			const item = itemById.get(logged.itemId);
			if (item?.unit && item.unit !== 'lb' && item.unit !== 'kg') continue;
			for (const set of logged.sets) {
				const weight = typeof set.weight === 'number' ? set.weight : Number(set.weight);
				if (!Number.isFinite(weight) || weight <= 0 || set.reps < 1) continue;
				const better =
					!best ||
					weight > best.weight ||
					(weight === best.weight && set.reps > best.reps) ||
					(weight === best.weight && set.reps === best.reps && session.date > best.date);
				if (better) {
					best = {
						type: 'lift',
						name: item?.name ?? 'an exercise',
						weight,
						unit: item?.unit === 'kg' || item?.unit === 'lb' ? item.unit : weightUnit,
						reps: set.reps,
						date: session.date,
					};
				}
			}
		}
	}
	if (best) return { kind: 'highlight', highlight: best };

	let volume: VolumeHighlight | null = null;
	for (const session of sessions) {
		if (session.totalVolume > 0 && (!volume || session.totalVolume > volume.volume)) {
			volume = { type: 'volume', volume: session.totalVolume, date: session.date };
		}
	}
	return volume ? { kind: 'highlight', highlight: volume } : null;
}

function habitsSlide(
	habits: readonly Habit[],
	logs: readonly HabitLog[],
	year: number,
): WrapSlide | null {
	const byId = new Map(habits.filter((h) => h.type !== 'mood').map((h) => [h.id, h]));
	const days = new Set<string>();
	const kept = new Map<string, number>();
	for (const log of logs) {
		const habit = byId.get(log.habitId);
		if (!habit || !inYear(log.date, year) || log.value <= 0) continue;
		days.add(log.date);
		const done = habit.dailyGoal ? log.value >= habit.dailyGoal : true;
		if (done) kept.set(habit.id, (kept.get(habit.id) ?? 0) + 1);
	}
	if (days.size === 0) return null;
	let top: { name: string; days: number } | null = null;
	for (const habit of habits) {
		const n = kept.get(habit.id) ?? 0;
		if (n > 0 && (!top || n > top.days)) top = { name: habit.name, days: n };
	}
	return { kind: 'habits', daysLogged: days.size, top };
}

function activitySlide(
	activities: readonly ActivityLog[],
	types: readonly ActivityType[],
): WrapSlide | null {
	if (activities.length === 0) return null;
	const typeById = new Map(types.map((t) => [t.id, t]));
	const counts = new Map<string, number>();
	let minutes = 0;
	for (const a of activities) {
		minutes += a.durationMinutes || 0;
		const type = typeById.get(a.typeId);
		if (type?.hidden) continue; // A hidden type leaves the mix; its entries still count.
		const name = type?.name ?? legacyTypeName(a);
		counts.set(name, (counts.get(name) ?? 0) + 1);
	}
	const mix = [...counts]
		.map(([name, count]) => ({ name, count }))
		.sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
		.slice(0, 3);
	return { kind: 'activity', entries: activities.length, minutes, mix };
}

function moodSlide(
	habits: readonly Habit[],
	logs: readonly HabitLog[],
	year: number,
): WrapSlide | null {
	const moodIds = moodHabitIds(habits);
	const byDay = new Map<string, number>();
	for (const log of logs) {
		if (moodIds.has(log.habitId) && inYear(log.date, year)) byDay.set(log.date, log.value);
	}
	if (byDay.size === 0) return null;
	const values = [...byDay.values()];
	const average = Math.round((values.reduce((a, b) => a + b, 0) / values.length) * 10) / 10;
	const tally = new Map<number, number>();
	for (const v of values) tally.set(Math.round(v), (tally.get(Math.round(v)) ?? 0) + 1);
	let topValue = 0;
	let topCount = 0;
	for (const [value, count] of tally) {
		if (count > topCount || (count === topCount && value > topValue)) {
			topValue = value;
			topCount = count;
		}
	}
	const label = MOOD_SCALE.find((m) => m.value === topValue)?.label ?? 'Normal';
	return { kind: 'mood', days: byDay.size, average, topLabel: label };
}

/** The longest run of days (or ISO weeks) in a row that have a record. */
export function longestRun(dates: Iterable<string>, unit: StreakUnit): number {
	const keys = new Set<string>();
	for (const d of dates) keys.add(unit === 'week' ? mondayOf(d) : d);
	const step = unit === 'week' ? 7 : 1;
	let longest = 0;
	for (const key of keys) {
		if (keys.has(addDays(key, -step))) continue; // Not the start of a run.
		let length = 1;
		while (keys.has(addDays(key, length * step))) length++;
		longest = Math.max(longest, length);
	}
	return longest;
}

/** The longest run across the trackers that are on; a run of one is not a streak. */
function streakSlide(datesByTracker: Record<StreakTracker, string[]>): WrapSlide | null {
	let best: { tracker: StreakTracker; label: string; count: number; unit: StreakUnit } | null =
		null;
	for (const info of STREAK_TRACKERS) {
		const count = longestRun(datesByTracker[info.tracker], info.unit);
		if (count < 2) continue;
		const days = count * (info.unit === 'week' ? 7 : 1);
		const bestDays = best ? best.count * (best.unit === 'week' ? 7 : 1) : 0;
		if (days > bestDays) {
			best = { tracker: info.tracker, label: info.label, count, unit: info.unit };
		}
	}
	return best ? { kind: 'streak', ...best } : null;
}

// ── The wrap ─────────────────────────────────────────────────

/**
 * The slides of Year wrap for one calendar year, in order (US-070 3d): Hello; Workouts;
 * Biggest lift; Habits; Activity mix; Mood or streak; closing line. A slide is skipped
 * when its tracker is off or has no data that year. A thin year keeps only Hello and the
 * closing line, with no totals (3e).
 */
export function wrapSlides(input: WrapInput): WrapSlide[] {
	const { year, toggles } = input;
	const activeDays = uniqueDays(logDates(input, toggles).filter((d) => inYear(d, year))).length;
	const thin = activeDays < THIN_YEAR_DAYS;
	const hello = helloSlide(year, activeDays, thin);
	const closing = closingSlide(year, thin);
	if (thin) return [hello, closing];

	const sessions = toggles.practice ? input.sessions.filter((s) => inYear(s.date, year)) : [];
	const activities = toggles.activity ? input.activities.filter((a) => inYear(a.date, year)) : [];

	const moodIds = moodHabitIds(input.habits);
	const habitDates = toggles.habits
		? input.habitLogs
				.filter((l) => inYear(l.date, year) && countsAsHabitLog(l, moodIds))
				.map((l) => l.date)
		: [];
	const datesByTracker: Record<StreakTracker, string[]> = {
		practice: sessions.map((s) => s.date),
		habits: habitDates,
		activity: activities.map((a) => a.date),
		health: toggles.health
			? input.healthReadings.filter((r) => inYear(r.date, year)).map((r) => r.date)
			: [],
		baselines: toggles.baselines
			? input.baselineLogs.filter((l) => inYear(l.date, year)).map((l) => l.date)
			: [],
	};

	const slides: (WrapSlide | null)[] = [
		hello,
		toggles.practice ? workoutsSlide(sessions) : null,
		toggles.practice ? highlightSlide(sessions, input.items, input.weightUnit) : null,
		toggles.habits ? habitsSlide(input.habits, input.habitLogs, year) : null,
		toggles.activity ? activitySlide(activities, input.activityTypes) : null,
		(toggles.habits ? moodSlide(input.habits, input.habitLogs, year) : null) ??
			streakSlide(datesByTracker),
		closing,
	];
	return slides.filter((s): s is WrapSlide => s !== null);
}
