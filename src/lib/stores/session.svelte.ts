import type {
	ActiveSession,
	ActiveItem,
	ActiveSet,
	Session,
	Routine,
	Program,
	Item,
	RoutineItem,
	LoggedItem,
	Metric,
} from '#lib/db/types';
import { db } from '#lib/db/database';
import { generateId } from '#lib/utils';
import { STORAGE_KEYS } from '#lib/storageKeys';
import { todayIso } from '#lib/date';
import { effectiveSections } from '#lib/discipline';
import { SvelteMap, SvelteSet } from 'svelte/reactivity';
import { suggestOverload } from '#lib/training/overload';
import { recordSwap } from '#lib/training/swap';

const ACTIVE_SESSION_KEY = STORAGE_KEYS.activeSession;

/**
 * Optional per-item weekly targets a plan engine (e.g. lift plans)
 * can pass into start(); they take precedence over the last-used prefill.
 */
export type PrescribedTargets = Map<string, { weight: number; reps?: number }>;

export type StartOptions = {
	date?: string;
	prescribed?: PrescribedTargets;
	/** The focus lift of a goal plan: it earns no overload suggestion. */
	focusItemId?: string;
	/** Work out overload suggestions from the last session of each item (US-076). */
	suggestOverload?: boolean;
};

type LastSets = Map<string, LoggedItem['sets']>;

/** The logged sets of each item in the newest saved session that has it. */
async function lastSetsByItem(): Promise<LastSets> {
	const sessions = await db.sessions.getAll();
	sessions.sort((a, b) =>
		a.date === b.date ? a.finishedAt.localeCompare(b.finishedAt) : a.date.localeCompare(b.date),
	);
	const last: LastSets = new SvelteMap();
	for (const session of sessions) {
		for (const logged of session.items) {
			if (logged.sets.length > 0) last.set(logged.itemId, logged.sets);
		}
	}
	return last;
}

function metricForLoggedItem(logged: LoggedItem): Metric {
	if (logged.checked !== undefined) return 'check';
	if (logged.value !== undefined || logged.skipped) return 'measure';
	return 'setsReps';
}

function valueForMeasure(logged: { skipped?: boolean; value?: number | null }): number | null {
	if (logged.skipped) return null;
	return logged.value ?? null;
}

function resolveFinishedAt(
	isEditing: boolean,
	originalFinishedAt: string | undefined,
	now: string,
): string {
	if (isEditing) return originalFinishedAt ?? now;
	return now;
}

function snapshotLog(log: Session): Session {
	return $state.snapshot(log) as Session;
}

function isSetsRepsItem(ai: ActiveItem): boolean {
	return ai.metric === undefined || ai.metric === 'setsReps';
}

class SessionStore {
	active = $state<ActiveSession | null>(null);
	isComplete = $state(false);
	completedSession = $state<Session | null>(null);

	get isActive(): boolean {
		return this.active !== null;
	}

	get activeItems(): ActiveItem[] {
		return this.active?.items ?? [];
	}

	get activeRoutineName(): string {
		return this.active?.routineName ?? '';
	}

	get activeDisciplineId(): string | null {
		return this.active?.disciplineId ?? null;
	}

	checkForRecovery(): boolean {
		const stored = localStorage.getItem(ACTIVE_SESSION_KEY);
		if (!stored) return false;

		try {
			JSON.parse(stored) as ActiveSession;
			return true;
		} catch {
			localStorage.removeItem(ACTIVE_SESSION_KEY);
			return false;
		}
	}

	recoverSession(): void {
		const stored = localStorage.getItem(ACTIVE_SESSION_KEY);
		if (!stored) return;
		try {
			this.active = JSON.parse(stored) as ActiveSession;
		} catch {
			localStorage.removeItem(ACTIVE_SESSION_KEY);
		}
	}

	private async buildStrengthItem(
		ri: RoutineItem,
		item: Item,
		prescribed?: { weight: number; reps?: number },
		lastSets?: LoggedItem['sets'],
	): Promise<ActiveItem> {
		const lastUsed = await db.itemLastUsed.get(ri.itemId);
		const defaultWeight: number | string = prescribed?.weight ?? lastUsed?.weight ?? 0;

		const targetReps =
			prescribed?.reps != null ? String(prescribed.reps) : (ri.reps ?? item.defaultReps ?? '8');
		let defaultReps = parseInt(targetReps.split('-')[0], 10) || 8;
		if (prescribed?.reps != null) {
			defaultReps = prescribed.reps;
		} else if (lastUsed?.reps) {
			defaultReps = lastUsed.reps;
		}

		const setCount = ri.sets ?? item.defaultSets ?? 1;
		const sets: ActiveSet[] = [];
		for (let i = 0; i < setCount; i++) {
			sets.push({
				setNumber: i + 1,
				targetReps,
				weight: defaultWeight,
				reps: defaultReps,
				completed: false,
				completedAt: null,
			});
		}

		const suggestion = lastSets
			? suggestOverload({
					lastSets,
					plannedSets: setCount,
					target: targetReps,
					unit: item.unit,
					step: item.weightIncrement ?? 5,
				})
			: null;

		return {
			itemId: item.id,
			unit: item.unit ?? 'bodyweight',
			sets,
			metric: 'setsReps',
			section: 'exercises',
			...(suggestion ? { suggestion } : {}),
		};
	}

	private buildCheckItem(item: Item, sectionKey: string): ActiveItem {
		return {
			itemId: item.id,
			unit: 'bodyweight',
			sets: [],
			metric: 'check',
			section: sectionKey,
			checked: false,
		};
	}

	private buildMeasureItem(item: Item, sectionKey: string): ActiveItem {
		return {
			itemId: item.id,
			unit: 'bodyweight',
			sets: [],
			metric: 'measure',
			section: sectionKey,
			value: null,
			measureMode: 'duration',
			skipped: false,
		};
	}

	private async buildActiveItems(
		routine: Routine,
		program: Program,
		itemMap: Map<string, Item>,
		options?: StartOptions,
	): Promise<ActiveItem[]> {
		const activeItems: ActiveItem[] = [];
		const sections = effectiveSections(program, routine);
		const prescribed = options?.prescribed;
		const lastSets = options?.suggestOverload ? await lastSetsByItem() : null;

		for (const section of sections) {
			for (const ri of section.items) {
				const item = itemMap.get(ri.itemId);
				if (!item) continue;

				if (section.metric === 'setsReps') {
					const earns = lastSets !== null && ri.itemId !== options?.focusItemId;
					activeItems.push(
						await this.buildStrengthItem(
							ri,
							item,
							prescribed?.get(ri.itemId),
							earns ? lastSets.get(ri.itemId) : undefined,
						),
					);
				} else if (section.metric === 'check') {
					activeItems.push(this.buildCheckItem(item, section.key));
				} else {
					activeItems.push(this.buildMeasureItem(item, section.key));
				}
			}
		}

		return activeItems;
	}

	private buildEditItemList(
		routine: Routine,
		program: Program,
		log: Session,
	): Array<{
		itemId: string;
		template?: RoutineItem;
		logged: LoggedItem;
		metric: Metric;
		section: string;
	}> {
		const loggedById = new SvelteMap(log.items.map((e) => [e.itemId, e]));
		const seen = new SvelteSet<string>();
		const result: Array<{
			itemId: string;
			template?: RoutineItem;
			logged: LoggedItem;
			metric: Metric;
			section: string;
		}> = [];

		for (const section of effectiveSections(program, routine)) {
			for (const ri of section.items) {
				seen.add(ri.itemId);
				result.push({
					itemId: ri.itemId,
					template: ri,
					logged: loggedById.get(ri.itemId) ?? { itemId: ri.itemId, sets: [] },
					metric: section.metric,
					section: section.key,
				});
			}
		}

		for (const logged of log.items) {
			if (!seen.has(logged.itemId)) {
				const item = { itemId: logged.itemId, sets: logged.sets ?? [] };
				const metric = metricForLoggedItem(logged);
				result.push({
					itemId: logged.itemId,
					logged: item,
					metric,
					section: '',
				});
			}
		}

		return result;
	}

	private hydrateSetFromLog(
		loggedSet: LoggedItem['sets'][number],
		setNumber: number,
		targetReps: string,
	): ActiveSet {
		return {
			setNumber,
			targetReps,
			weight: loggedSet.weight,
			reps: loggedSet.reps,
			completed: true,
			completedAt: loggedSet.completedAt,
		};
	}

	async start(
		routine: Routine,
		program: Program,
		itemMap: Map<string, Item>,
		options?: StartOptions,
	): Promise<void> {
		const date = options?.date ?? todayIso();
		const now = new Date().toISOString();
		const items = await this.buildActiveItems(routine, program, itemMap, options);

		this.active = {
			id: generateId(),
			disciplineId: program.disciplineId,
			date,
			routineId: routine.id,
			routineName: routine.name,
			programId: program.id,
			startedAt: now,
			items,
			isEditing: false,
			...(options?.focusItemId ? { focusItemId: options.focusItemId } : {}),
		};

		this.persist();
	}

	async editSession(
		log: Session,
		routine: Routine,
		program: Program,
		itemMap: Map<string, Item>,
	): Promise<void> {
		const snapshot = snapshotLog(log);
		const items: ActiveItem[] = [];
		const editList = this.buildEditItemList(routine, program, snapshot);

		for (const entry of editList) {
			const item = itemMap.get(entry.itemId);
			if (!item) continue;

			if (entry.metric === 'check') {
				items.push({
					itemId: item.id,
					unit: 'bodyweight',
					sets: [],
					metric: 'check',
					section: entry.section,
					checked: entry.logged.checked ?? false,
				});
				continue;
			}

			if (entry.metric === 'measure') {
				items.push({
					itemId: item.id,
					unit: 'bodyweight',
					sets: [],
					metric: 'measure',
					section: entry.section,
					value: valueForMeasure(entry.logged),
					measureMode: entry.logged.measureMode ?? 'duration',
					skipped: entry.logged.skipped ?? false,
				});
				continue;
			}

			const template = entry.template;
			const loggedItem = entry.logged;
			const setCount = Math.max(template?.sets ?? 0, loggedItem.sets.length, 1);
			const targetReps = template?.reps ?? String(loggedItem.sets[0]?.reps ?? 8);
			const sets: ActiveSet[] = [];

			for (let i = 0; i < setCount; i++) {
				const loggedSet = loggedItem.sets.find((s) => s.setNumber === i + 1) ?? loggedItem.sets[i];
				if (loggedSet) {
					sets.push(this.hydrateSetFromLog(loggedSet, i + 1, targetReps));
				} else {
					const lastUsed = await db.itemLastUsed.get(entry.itemId);
					sets.push({
						setNumber: i + 1,
						targetReps,
						weight: lastUsed?.weight ?? 0,
						reps: lastUsed?.reps ?? (parseInt(targetReps.split('-')[0], 10) || 8),
						completed: false,
						completedAt: null,
					});
				}
			}

			items.push({
				itemId: item.id,
				unit: item.unit ?? 'bodyweight',
				sets,
				metric: 'setsReps',
				section: entry.section || 'exercises',
			});
		}

		this.active = {
			id: snapshot.id,
			disciplineId: snapshot.disciplineId,
			date: snapshot.date,
			routineId: snapshot.routineId,
			routineName: routine.name,
			programId: snapshot.programId,
			startedAt: snapshot.startedAt,
			items,
			isEditing: true,
			originalFinishedAt: snapshot.finishedAt,
			originalDurationSeconds: snapshot.durationSeconds,
		};

		this.persist();
	}

	async completeSet(itemIndex: number, setIndex: number): Promise<void> {
		if (!this.active) return;
		const item = this.active.items[itemIndex];
		if (!item) return;
		const set = item.sets[setIndex];
		if (!set || set.completed) return;
		await this.logSet(itemIndex, setIndex, set.weight, set.reps);
	}

	async logSet(
		itemIndex: number,
		setIndex: number,
		weight: number | string,
		reps: number,
	): Promise<void> {
		if (!this.active) return;

		const item = this.active.items[itemIndex];
		if (!item) return;

		const set = item.sets[setIndex];
		if (!set) return;

		set.weight = weight;
		set.reps = reps;
		set.completed = true;
		set.completedAt = set.completedAt ?? new Date().toISOString();

		for (let i = setIndex + 1; i < item.sets.length; i++) {
			if (!item.sets[i].completed) {
				item.sets[i].weight = weight;
			}
		}

		try {
			await db.itemLastUsed.put(
				$state.snapshot({
					itemId: item.itemId,
					weight,
					reps,
				}),
			);
		} catch (e) {
			console.error('Failed to save last used weight:', e);
		}

		this.persist();
	}

	/**
	 * Put `item` in place of the exercise at `itemIndex`, with the same sets and target
	 * reps, starting at its own last weight (US-077). Only before a set of it is logged.
	 */
	async swapItem(itemIndex: number, item: Item): Promise<void> {
		if (!this.active) return;
		const old = this.active.items[itemIndex];
		if (!old || old.sets.some((s) => s.completed)) return;
		if (this.active.items.some((ai) => ai.itemId === item.id)) return;
		const targetReps = old.sets[0]?.targetReps ?? item.defaultReps ?? '8';
		const replacement = await this.buildStrengthItem(
			{ itemId: item.id, sets: old.sets.length, reps: targetReps },
			item,
		);
		if (!this.active) return;
		replacement.section = old.section ?? 'exercises';
		this.active.items[itemIndex] = replacement;
		this.active.swaps = recordSwap(this.active.swaps ?? [], old.itemId, item.id);
		this.persist();
	}

	/** Use the suggested weight on every open set of an item (US-076). */
	useSuggestion(itemIndex: number): void {
		const item = this.active?.items[itemIndex];
		if (!item?.suggestion) return;
		const { weight } = item.suggestion;
		for (const set of item.sets) {
			if (!set.completed) set.weight = weight;
		}
		delete item.suggestion;
		this.persist();
	}

	/** Start the rest timer, replacing any that runs (US-075). */
	startRest(seconds: number): void {
		if (!this.active) return;
		this.active.restEndsAt = new Date(Date.now() + seconds * 1000).toISOString();
		this.active.restSeconds = seconds;
		this.persist();
	}

	/** Add time to the running rest timer. */
	extendRest(seconds: number): void {
		if (!this.active?.restEndsAt) return;
		const end = Math.max(Date.now(), Date.parse(this.active.restEndsAt));
		this.active.restEndsAt = new Date(end + seconds * 1000).toISOString();
		this.active.restSeconds = (this.active.restSeconds ?? 0) + seconds;
		this.persist();
	}

	clearRest(): void {
		if (!this.active?.restEndsAt) return;
		delete this.active.restEndsAt;
		delete this.active.restSeconds;
		this.persist();
	}

	toggleCheck(itemIndex: number): void {
		if (!this.active) return;
		const item = this.active.items[itemIndex];
		if (!item || item.metric !== 'check') return;
		item.checked = !item.checked;
		this.persist();
	}

	setMeasure(itemIndex: number, value: number, mode: 'duration' | 'reps'): void {
		if (!this.active) return;
		const item = this.active.items[itemIndex];
		if (!item || item.metric !== 'measure') return;
		item.value = value;
		item.measureMode = mode;
		item.skipped = false;
		this.persist();
	}

	skipItem(itemIndex: number): void {
		if (!this.active) return;
		const item = this.active.items[itemIndex];
		if (!item || item.metric !== 'measure') return;
		item.skipped = true;
		item.value = null;
		this.persist();
	}

	private serializeLoggedItems(activeItems: ActiveItem[], now: string): LoggedItem[] {
		const loggedItems: LoggedItem[] = [];

		for (const ai of activeItems) {
			if (isSetsRepsItem(ai)) {
				const sets = ai.sets
					.filter((s) => s.completed)
					.map((s, i) => ({
						setNumber: i + 1,
						weight: s.weight,
						reps: s.reps,
						completedAt: s.completedAt ?? now,
					}));
				if (sets.length > 0) {
					loggedItems.push({ itemId: ai.itemId, sets });
				}
			} else if (ai.metric === 'check' && ai.checked) {
				loggedItems.push({ itemId: ai.itemId, sets: [], checked: true });
			} else if (ai.metric === 'measure') {
				if (ai.skipped) {
					loggedItems.push({ itemId: ai.itemId, sets: [], skipped: true });
				} else if (ai.value != null) {
					loggedItems.push({
						itemId: ai.itemId,
						sets: [],
						value: ai.value,
						measureMode: ai.measureMode ?? 'duration',
					});
				}
			}
		}

		return loggedItems;
	}

	async finish(durationSeconds?: number): Promise<void> {
		if (!this.active) return;

		const now = new Date().toISOString();
		const isEditing = this.active.isEditing === true;
		const loggedItems = this.serializeLoggedItems(this.active.items, now);

		let totalVolume = 0;
		let totalSets = 0;
		for (const item of loggedItems) {
			totalSets += item.sets.length;
			for (const s of item.sets) {
				if (typeof s.weight === 'number') {
					totalVolume += s.weight * s.reps;
				}
			}
		}

		const elapsed = isEditing
			? (this.active.originalDurationSeconds ??
				Math.round((Date.now() - new Date(this.active.startedAt).getTime()) / 1000))
			: (durationSeconds ??
				Math.round((Date.now() - new Date(this.active.startedAt).getTime()) / 1000));

		const session: Session = {
			id: this.active.id,
			disciplineId: this.active.disciplineId,
			date: this.active.date,
			routineId: this.active.routineId,
			programId: this.active.programId,
			startedAt: this.active.startedAt,
			finishedAt: resolveFinishedAt(isEditing, this.active.originalFinishedAt, now),
			durationSeconds: elapsed,
			totalVolume,
			totalSets,
			items: loggedItems,
		};

		try {
			await db.sessions.put($state.snapshot(session));
		} catch (e) {
			console.error('Failed to save session:', e);
			throw e;
		}
		localStorage.removeItem(ACTIVE_SESSION_KEY);

		this.completedSession = session;
		this.active = null;
		this.isComplete = true;
	}

	abandon(): void {
		localStorage.removeItem(ACTIVE_SESSION_KEY);
		this.active = null;
		this.isComplete = false;
		this.completedSession = null;
	}

	dismissComplete(): void {
		this.isComplete = false;
		this.completedSession = null;
	}

	private persist(): void {
		if (!this.active) return;
		localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify(this.active));
	}
}

export const sessionStore = new SessionStore();
