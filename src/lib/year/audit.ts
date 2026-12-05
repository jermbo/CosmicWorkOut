/*
 * Year audit and Keep this (v1.14.0, US-071). Pure: the live habits, baselines, and plan
 * plus what the user chose on each step go in; a structured snapshot comes out. No stores,
 * no DOM. The snapshot is what Keep this saves — one record per calendar year, so keeping
 * the same year again replaces it. Tested in audit.test.ts.
 */
import type { Baseline, BaselineMeasure, DistanceUnit, Habit, HabitType } from '../db/types.ts';
import type { GoalPlan } from '../goalPlans/types.ts';

export type HabitsChoice = 'keep' | 'tweak' | 'add';
export type BaselinesChoice = 'keep' | 'tweak' | 'add';
export type GoalChoice = 'set' | 'on-track' | 'change';

export const AUDIT_STEPS = ['habits', 'baselines', 'goal', 'keep'] as const;
export type AuditStep = (typeof AUDIT_STEPS)[number];

/** What the user chose on each step. A step the user skipped has no choice yet. */
export type AuditChoices = {
	habits?: HabitsChoice;
	baselines?: BaselinesChoice;
	goal?: GoalChoice;
};

export type AuditHabit = {
	name: string;
	type: HabitType;
	unit: string;
	dailyGoal?: number;
};

export type AuditBaselineMetric = {
	name: string;
	measure: BaselineMeasure;
	baseline: number;
	unit?: DistanceUnit;
	label?: string;
};

export type AuditBaseline = { name: string; metrics: AuditBaselineMetric[] };

export type AuditGoal = {
	/** The plan's name, e.g. "Bench Goal 01". */
	plan: string;
	/** The focus lift's name, e.g. "Bench Press". */
	focus: string;
	target: { weight: number; reps: number };
	unit: 'lb' | 'kg';
};

/**
 * One kept Year audit. `year` is the key: a calendar year has at most one. The three
 * sections are a snapshot of what the user saw and chose when they kept it — not a
 * free-form note — and they never follow later edits to the live trackers.
 */
export type YearAudit = {
	year: number;
	/** ISO date-time that Keep this was last tapped for this year. */
	keptAt: string;
	habits: { choice: HabitsChoice; items: AuditHabit[] };
	baselines: { choice: BaselinesChoice; items: AuditBaseline[] };
	goal: { choice: GoalChoice; current: AuditGoal | null };
};

export type SnapshotInput = {
	year: number;
	keptAt: string;
	choices: AuditChoices;
	/** Habits that are live now. Inactive ones are left out. */
	habits: readonly Habit[];
	baselines: readonly Baseline[];
	/** The active plan, or null. */
	plan: GoalPlan | null;
	/** Names of exercises by id, to name the focus lift. */
	itemNames: ReadonlyMap<string, string>;
	weightUnit: 'lb' | 'kg';
};

// ── Which years ──────────────────────────────────────────────

function isDecember(today: string): boolean {
	return today.slice(5, 7) === '12';
}

/**
 * The years that Year audit can run for. The current year is always open ("any time of
 * year", US-071 1b); in December the year ahead is open too. A past year is not: its
 * live trackers are not that year's.
 */
export function auditYears(today: string): number[] {
	const current = Number(today.slice(0, 4));
	return isDecember(today) ? [current + 1, current] : [current];
}

export function canRunAudit(year: number, today: string): boolean {
	return Number.isInteger(year) && auditYears(today).includes(year);
}

// ── Snapshot ─────────────────────────────────────────────────

function habitItems(habits: readonly Habit[]): AuditHabit[] {
	// Mood is the protected habit with its own scale; the audit is about the habits you choose.
	return [...habits]
		.filter((h) => h.active && h.type !== 'mood')
		.sort((a, b) => a.sortOrder - b.sortOrder)
		.map((h) => {
			const item: AuditHabit = { name: h.name, type: h.type, unit: h.unit };
			if (h.dailyGoal !== undefined) item.dailyGoal = h.dailyGoal;
			return item;
		});
}

function baselineItems(baselines: readonly Baseline[]): AuditBaseline[] {
	return [...baselines]
		.filter((b) => b.active)
		.sort((a, b) => a.sortOrder - b.sortOrder)
		.map((b) => ({
			name: b.name,
			metrics: b.metrics
				.filter((m) => !m.removed)
				.map((m) => {
					const metric: AuditBaselineMetric = {
						name: m.name,
						measure: m.measure,
						baseline: m.baseline,
					};
					if (m.unit !== undefined) metric.unit = m.unit;
					if (m.label !== undefined) metric.label = m.label;
					return metric;
				}),
		}));
}

function goalOf(
	plan: GoalPlan | null,
	itemNames: ReadonlyMap<string, string>,
	weightUnit: 'lb' | 'kg',
): AuditGoal | null {
	if (!plan) return null;
	return {
		plan: plan.name,
		focus: itemNames.get(plan.focusItemId) ?? plan.name,
		target: { weight: plan.goal.weight, reps: plan.goal.reps },
		unit: weightUnit,
	};
}

/** What a step says when the user moved past it without choosing. */
export function defaultGoalChoice(plan: GoalPlan | null): GoalChoice {
	return plan ? 'on-track' : 'set';
}

/**
 * Build the record that Keep this saves. A step with no choice reads as the quiet one:
 * keep for habits and baselines, and for the goal on-track (or set when there is no plan).
 */
export function buildSnapshot(input: SnapshotInput): YearAudit {
	const { choices } = input;
	return {
		year: input.year,
		keptAt: input.keptAt,
		habits: { choice: choices.habits ?? 'keep', items: habitItems(input.habits) },
		baselines: { choice: choices.baselines ?? 'keep', items: baselineItems(input.baselines) },
		goal: {
			choice: choices.goal ?? defaultGoalChoice(input.plan),
			current: goalOf(input.plan, input.itemNames, input.weightUnit),
		},
	};
}

// ── Keep this ────────────────────────────────────────────────

/**
 * Apply Keep this to the kept audits: the new audit replaces the one for the same year,
 * and a different year is added beside it. Newest year first. Never changes the input.
 */
export function keepAudit(existing: readonly YearAudit[], next: YearAudit): YearAudit[] {
	return [...existing.filter((a) => a.year !== next.year), next].sort((a, b) => b.year - a.year);
}

export function keptAuditFor(audits: readonly YearAudit[], year: number): YearAudit | undefined {
	return audits.find((a) => a.year === year);
}

/** The years with a kept audit, newest first. */
export function keptYears(audits: readonly YearAudit[]): number[] {
	return audits.map((a) => a.year).sort((a, b) => b - a);
}

// ── Words ────────────────────────────────────────────────────

export function describeHabit(h: AuditHabit): string {
	if (h.dailyGoal === undefined) return h.name;
	return `${h.name} · goal ${h.dailyGoal}${h.unit ? ` ${h.unit}` : ''}`;
}

export function describeMetric(m: AuditBaselineMetric): string {
	if (m.measure === 'duration') return `${m.name} ${m.baseline} min`;
	if (m.measure === 'distance') return `${m.name} ${m.baseline} ${m.unit ?? ''}`.trim();
	return `${m.name} ${m.baseline}${m.label ? ` ${m.label}` : ''}`;
}

export const HABITS_CHOICE_LABEL: Record<HabitsChoice, string> = {
	keep: 'Keep as they are',
	tweak: 'Tweak some',
	add: 'Add one',
};

export const BASELINES_CHOICE_LABEL: Record<BaselinesChoice, string> = {
	keep: 'Keep as they are',
	tweak: 'Tweak some',
	add: 'Add one',
};

export const GOAL_CHOICE_LABEL: Record<GoalChoice, string> = {
	set: 'Set a goal',
	'on-track': 'On track',
	change: 'Change it',
};
