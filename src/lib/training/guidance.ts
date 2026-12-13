/*
 * Training guidance shown around a strength session: rest per exercise, a session-length
 * estimate, and the one-time "Before you start" note. The numbers follow
 * docs/architecture/training-guidelines.md.
 */
import type { ExerciseType } from '../db/types.ts';
import { STORAGE_KEYS } from '../storageKeys.ts';

export const TRAINING_NOTE_KEY = STORAGE_KEYS.trainingNoteSeen;

const WARM_UP_SECONDS = 5 * 60;
const SECONDS_PER_REP = 3;
const MIN_WORK_SECONDS = 20;
const SETUP_SECONDS = 60;
const RAMP_UP_SECONDS = 3 * 60;

export type Rest = { label: string; seconds: number };

const REST_HEAVY: Rest = { label: 'Rest 2-3 min', seconds: 150 };
const REST_COMPOUND: Rest = { label: 'Rest 1-2 min', seconds: 90 };
const REST_SHORT: Rest = { label: 'Rest 60-90 s', seconds: 75 };

/** The highest number in a rep target such as `8-12`, `10 ea`, or `45 s`. */
function topOf(target: string): number {
	const numbers = target.match(/\d+/g)?.map(Number) ?? [];
	return numbers.length ? Math.max(...numbers) : 0;
}

/** Rest before the next set: longer for heavy multi-joint lifts, shorter for the rest. */
export function restFor(exerciseType: ExerciseType | undefined, target: string): Rest {
	if (exerciseType && exerciseType !== 'compound') return REST_SHORT;
	if (/\bs\b/.test(target)) return REST_SHORT;
	const top = topOf(target);
	if (top > 0 && top <= 6) return REST_HEAVY;
	return REST_COMPOUND;
}

function workSeconds(target: string): number {
	const sides = /\bea\b/.test(target) ? 2 : 1;
	const top = topOf(target);
	const each = /\bs\b/.test(target) ? top : top * SECONDS_PER_REP;
	return Math.max(each, MIN_WORK_SECONDS) * sides;
}

export type EstimateSlot = { sets: number; reps: string; exerciseType?: ExerciseType };

function slotSeconds(slot: EstimateSlot): number {
	const rest = restFor(slot.exerciseType, slot.reps);
	const rampUp = rest === REST_HEAVY ? RAMP_UP_SECONDS : 0;
	return SETUP_SECONDS + rampUp + slot.sets * (workSeconds(slot.reps) + rest.seconds);
}

/**
 * Minutes for a session, to the nearest 5: a general warm-up, then for each exercise its
 * setup, lighter ramp-up sets before a heavy lift, and the work and rest of each set.
 */
export function estimateMinutes(slots: EstimateSlot[]): number {
	const seconds = slots.reduce((total, slot) => total + slotSeconds(slot), WARM_UP_SECONDS);
	return Math.max(5, Math.round(seconds / 60 / 5) * 5);
}

type Store = Pick<Storage, 'getItem' | 'setItem'>;

function defaultStore(): Store | null {
	try {
		return typeof localStorage === 'undefined' ? null : localStorage;
	} catch {
		return null;
	}
}

/** Whether this device has seen the note. Blocked storage reads as seen, so it never nags. */
export function trainingNoteSeen(store: Store | null = defaultStore()): boolean {
	try {
		return store === null || store.getItem(TRAINING_NOTE_KEY) !== null;
	} catch {
		return true;
	}
}

export function markTrainingNoteSeen(store: Store | null = defaultStore()): void {
	try {
		store?.setItem(TRAINING_NOTE_KEY, '1');
	} catch {
		// Storage is blocked: the note shows again next time, which is harmless.
	}
}
