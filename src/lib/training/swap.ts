/*
 * Exercise swap (US-077): which exercises can stand in for one in a session, and how a
 * swap changes the rest of a plan. Pure, so the order a beginner sees can be tested.
 */
import type { CatalogDifficulty, Item, Program } from '../db/types.ts';

const LEVEL_ORDER: Record<CatalogDifficulty, number> = {
	beginner: 0,
	intermediate: 1,
	advanced: 2,
};

type SwapCandidate = Pick<
	Item,
	'id' | 'name' | 'disciplineId' | 'cat' | 'exerciseType' | 'difficulty' | 'metric'
>;

/**
 * The items with the same body part and the same kind of lift, easiest first, then by
 * name. Items in `exclude` (the rest of the session) are left out, so a session never
 * holds one exercise twice.
 */
export function similarItems<T extends SwapCandidate>(
	item: SwapCandidate,
	library: readonly T[],
	exclude: ReadonlySet<string> = new Set(),
): T[] {
	if (!item.cat || !item.exerciseType) return [];
	return library
		.filter(
			(other) =>
				other.id !== item.id &&
				!exclude.has(other.id) &&
				other.disciplineId === item.disciplineId &&
				other.metric === item.metric &&
				other.cat === item.cat &&
				other.exerciseType === item.exerciseType,
		)
		.sort((a, b) => {
			const level =
				LEVEL_ORDER[a.difficulty ?? 'intermediate'] - LEVEL_ORDER[b.difficulty ?? 'intermediate'];
			return level !== 0 ? level : a.name.localeCompare(b.name);
		});
}

/** One swap made during a session: the planned exercise and the one done in its place. */
export type Swap = { fromItemId: string; toItemId: string };

/**
 * Record a swap in the session's list. Swapping an exercise that came in by a swap keeps
 * the planned one as its source, and swapping back to the planned one drops the entry.
 */
export function recordSwap(swaps: readonly Swap[], fromItemId: string, toItemId: string): Swap[] {
	const earlier = swaps.find((s) => s.toItemId === fromItemId);
	const planned = earlier ? earlier.fromItemId : fromItemId;
	const rest = swaps.filter((s) => s !== earlier);
	return planned === toItemId ? rest : [...rest, { fromItemId: planned, toItemId }];
}

/**
 * The plan with `swap` applied from the week of `routineId` on: every routine in that week
 * and later that lists the planned exercise lists the new one, with the same sets and reps.
 * Earlier weeks keep what was done. Returns null when nothing changes.
 */
export function applySwapToPlan(program: Program, routineId: string, swap: Swap): Program | null {
	const fromWeek = program.weeks.find((w) => w.routines.some((r) => r.id === routineId));
	if (!fromWeek) return null;
	let changed = false;
	const weeks = program.weeks.map((week) => {
		if (week.weekNumber < fromWeek.weekNumber) return week;
		return {
			...week,
			routines: week.routines.map((routine) => ({
				...routine,
				sections: routine.sections.map((section) => ({
					...section,
					items: section.items.map((ri) => {
						if (ri.itemId !== swap.fromItemId) return ri;
						changed = true;
						return { ...ri, itemId: swap.toItemId };
					}),
				})),
			})),
		};
	});
	return changed ? { ...program, weeks } : null;
}
