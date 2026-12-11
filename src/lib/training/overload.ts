/*
 * Overload suggestions (US-076): when the last session of an exercise hit the top of the
 * rep range on every planned set, at one weight, suggest one weight step more. The rule
 * follows "add one weight step next time" in docs/architecture/training-guidelines.md.
 */
import type { WeightUnit } from '../db/types.ts';

export type OverloadInput = {
	/** The logged sets of the exercise in its last saved session. */
	lastSets: { weight: number | string; reps: number }[];
	/** How many sets the plan asks for today. */
	plannedSets: number;
	/** The rep target, such as `8-12` or `5`. */
	target: string;
	unit: WeightUnit | undefined;
	/** The item's weight step: 2.5, 5, or 10. */
	step: number;
};

export type OverloadSuggestion = { weight: number; reps: number };

/** The top of a rep target: 12 for `8-12`, 5 for `5`. Null for a timed or each-side target. */
export function topOfRange(target: string): number | null {
	if (/\bs\b/.test(target)) return null;
	const numbers = target.match(/\d+/g)?.map(Number) ?? [];
	return numbers.length ? Math.max(...numbers) : null;
}

/** One weight step above the last weight, or null when the last session did not earn it. */
export function suggestOverload(input: OverloadInput): OverloadSuggestion | null {
	const { lastSets, plannedSets, target, unit, step } = input;
	if (unit !== 'lb' && unit !== 'kg') return null;
	if (plannedSets < 1 || lastSets.length < plannedSets) return null;
	const top = topOfRange(target);
	if (top === null) return null;
	const first = lastSets[0].weight;
	if (typeof first !== 'number' || first <= 0) return null;
	const allEarned = lastSets.every((s) => s.weight === first && s.reps >= top);
	if (!allEarned) return null;
	return { weight: first + (step > 0 ? step : 5), reps: top };
}
