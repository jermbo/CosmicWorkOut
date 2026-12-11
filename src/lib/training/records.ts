/*
 * Personal records (US-053). A set is a best when no earlier set of the same exercise was
 * at least as heavy and had at least as many reps; a bodyweight or band set when it has
 * more reps than ever. The first session of an exercise sets the starting point silently.
 * Worked out from saved sessions each time, so an edit or a delete changes them.
 */
import type { ExerciseType, Session, WeightUnit } from '../db/types.ts';

export type RecordSet = { weight: number; reps: number };

export type PersonalRecord = {
	sessionId: string;
	date: string;
	itemId: string;
	/** The best set of this exercise in this session that set a record. */
	set: RecordSet;
	/** What it beat: the best earlier set at the same weight, else the heaviest earlier set. */
	was: RecordSet;
	/** Weighted: weight × reps beats. Reps only: more reps than ever. */
	repsOnly: boolean;
};

export type RecordItemInfo = { unit?: WeightUnit; exerciseType?: ExerciseType };

function numericWeight(weight: number | string): number {
	return typeof weight === 'number' && Number.isFinite(weight) ? weight : 0;
}

/** The set a weighted set beat: the most reps at the same weight, else the heaviest. */
function beaten(history: RecordSet[], set: RecordSet): RecordSet {
	const same = history.filter((h) => h.weight === set.weight);
	const pool = same.length > 0 ? same : history;
	return pool.reduce((best, h) =>
		h.weight > best.weight || (h.weight === best.weight && h.reps > best.reps) ? h : best,
	);
}

function better(a: RecordSet, b: RecordSet): boolean {
	return a.weight > b.weight || (a.weight === b.weight && a.reps > b.reps);
}

/**
 * Every record, one per exercise per session (its best record set), oldest first.
 * `itemInfo` decides how an exercise counts; timed holds are left out.
 */
export function findRecords(
	sessions: readonly Session[],
	itemInfo: (itemId: string) => RecordItemInfo | undefined,
): PersonalRecord[] {
	const ordered = [...sessions].sort((a, b) =>
		a.date === b.date ? a.finishedAt.localeCompare(b.finishedAt) : a.date.localeCompare(b.date),
	);
	const history = new Map<string, RecordSet[]>();
	const records: PersonalRecord[] = [];

	for (const session of ordered) {
		for (const logged of session.items) {
			if (logged.sets.length === 0) continue;
			const info = itemInfo(logged.itemId);
			if (info?.exerciseType === 'isometric') continue;
			const repsOnly = info?.unit === 'bodyweight' || info?.unit === 'band';
			const past = history.get(logged.itemId);
			const sets = logged.sets.map((s) => ({
				weight: repsOnly ? 0 : numericWeight(s.weight),
				reps: s.reps,
			}));

			if (!past) {
				history.set(logged.itemId, sets);
				continue;
			}

			let best: { set: RecordSet; was: RecordSet } | null = null;
			for (const set of sets) {
				const isRecord = repsOnly
					? past.every((h) => set.reps > h.reps)
					: !past.some((h) => h.weight >= set.weight && h.reps >= set.reps);
				if (isRecord) {
					const was = repsOnly
						? past.reduce((m, h) => (h.reps > m.reps ? h : m))
						: beaten(past, set);
					if (!best || better(set, best.set)) best = { set, was };
				}
				// A later set of the same session must beat this one too.
				past.push(set);
			}

			if (best) {
				records.push({
					sessionId: session.id,
					date: session.date,
					itemId: logged.itemId,
					set: best.set,
					was: best.was,
					repsOnly,
				});
			}
		}
	}

	return records;
}

/** "135 × 6", or "16 reps" for a reps-only best. */
export function formatRecordSet(set: RecordSet, repsOnly: boolean, unit: string): string {
	return repsOnly ? `${set.reps} reps` : `${set.weight} ${unit} × ${set.reps}`;
}
