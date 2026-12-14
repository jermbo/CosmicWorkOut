import type {
	Item,
	Program,
	Session,
	ItemLastUsed,
	ActivityLog,
	ActivityType,
	Habit,
	HabitLog,
	HealthReading,
	Baseline,
	BaselineLog,
} from './types';
import type { YearAudit } from '#lib/year/audit';
import type { GoalPlan } from '#lib/goalPlans/types';
import { builtInItems, builtInPrograms, builtInHabits } from './seed';
import { generateDebugSeedData } from './debugSeed';
import { generateGoalPlanSampleData } from '#lib/goalPlans/sampleData';
import { toastStore } from '#lib/stores/toast.svelte';
import { assignTypeIds, mergeDuplicateNames, starterTypes } from '#lib/activityTypes';
import { generateId } from '#lib/utils';
import { APP_SLUG } from '#lib/app';
import { STORAGE_KEYS } from '#lib/storageKeys';

function reportWriteError(error: unknown): void {
	console.error('IndexedDB write failed:', error);
	toastStore.error("Couldn't save your changes. Please try again.");
}

const DB_NAME = APP_SLUG;
const DB_VERSION = 13;

/** Every IndexedDB object store — keep in sync with onupgradeneeded. */
export const ALL_STORE_NAMES = [
	'items',
	'programs',
	'sessions',
	'itemLastUsed',
	'activities',
	'activityTypes',
	'habits',
	'habitLogs',
	'healthReadings',
	'goalPlans',
	'baselines',
	'baselineLogs',
	'yearAudits',
] as const;

let dbInstance: IDBDatabase | null = null;
/** In-flight open — prevents leaked connections when callers race before dbInstance is set. */
let opening: Promise<IDBDatabase> | null = null;

function openDB(): Promise<IDBDatabase> {
	if (dbInstance) return Promise.resolve(dbInstance);
	if (opening) return opening;

	opening = new Promise((resolve, reject) => {
		const request = indexedDB.open(DB_NAME, DB_VERSION);

		request.onupgradeneeded = (event) => {
			const req = event.target as IDBOpenDBRequest;
			const db = req.result;
			const tx = req.transaction!;

			// Idempotent, non-destructive migration: create only stores/indexes that
			// don't already exist so bumping DB_VERSION never wipes user data.
			// Future schema changes append new ensureStore/ensureIndex calls (and
			// data transforms keyed on event.oldVersion when needed).
			const ensureStore = (name: string, opts: IDBObjectStoreParameters): IDBObjectStore =>
				db.objectStoreNames.contains(name)
					? tx.objectStore(name)
					: db.createObjectStore(name, opts);

			const ensureIndex = (store: IDBObjectStore, name: string, keyPath: string): void => {
				if (!store.indexNames.contains(name)) store.createIndex(name, keyPath);
			};

			ensureStore('items', { keyPath: 'id' });

			ensureStore('programs', { keyPath: 'id' });

			const sessionStore = ensureStore('sessions', { keyPath: 'id' });
			ensureIndex(sessionStore, 'by_date', 'date');

			ensureStore('itemLastUsed', { keyPath: 'itemId' });

			const actStore = ensureStore('activities', { keyPath: 'id' });
			ensureIndex(actStore, 'by_date', 'date');

			// v12 (v1.13.0, US-061): the user's own list of activity types. The entries
			// get their type ids in initDB (ensureActivityTypes), which also repairs a
			// restore of an older backup the same way.
			ensureStore('activityTypes', { keyPath: 'id' });

			ensureStore('habits', { keyPath: 'id' });

			const hlStore = ensureStore('habitLogs', { keyPath: 'id' });
			ensureIndex(hlStore, 'by_date', 'date');
			ensureIndex(hlStore, 'by_habit', 'habitId');

			const hrStore = ensureStore('healthReadings', { keyPath: 'id' });
			ensureIndex(hrStore, 'by_date', 'date');
			ensureIndex(hrStore, 'by_metric', 'metricId');

			const gpStore = ensureStore('goalPlans', { keyPath: 'id' });
			ensureIndex(gpStore, 'by_status', 'status');

			ensureStore('baselines', { keyPath: 'id' });

			const blStore = ensureStore('baselineLogs', { keyPath: 'id' });
			ensureIndex(blStore, 'by_date', 'date');
			ensureIndex(blStore, 'by_baseline', 'baselineId');

			// v13 (v1.14.0, US-071): kept Year audits, one per calendar year. The year is
			// the key, so Keep this on the same year overwrites its record.
			ensureStore('yearAudits', { keyPath: 'year' });

			// v11 (v1.10.0): Baselines were reshaped — 1 to n typed metrics, no direction.
			// v1.9.0 baseline data was test-only, so it is dropped rather than converted.
			if (event.oldVersion >= 10 && event.oldVersion < 11) {
				tx.objectStore('baselines').clear();
				blStore.clear();
			}
		};

		request.onsuccess = (event) => {
			const db = (event.target as IDBOpenDBRequest).result;
			db.onversionchange = () => {
				db.close();
				if (dbInstance === db) dbInstance = null;
			};
			dbInstance = db;
			opening = null;
			resolve(db);
		};

		request.onerror = (event) => {
			opening = null;
			reject((event.target as IDBOpenDBRequest).error);
		};
	});

	return opening;
}

async function getAll<T>(storeName: string): Promise<T[]> {
	const db = await openDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(storeName, 'readonly');
		const store = tx.objectStore(storeName);
		const request = store.getAll();

		request.onsuccess = () => resolve(request.result as T[]);
		request.onerror = () => reject(request.error);
	});
}

async function getOne<T>(storeName: string, key: string): Promise<T | undefined> {
	const db = await openDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(storeName, 'readonly');
		const store = tx.objectStore(storeName);
		const request = store.get(key);

		request.onsuccess = () => resolve(request.result as T | undefined);
		request.onerror = () => reject(request.error);
	});
}

async function putRecord<T>(storeName: string, value: T): Promise<void> {
	const db = await openDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(storeName, 'readwrite');
		const store = tx.objectStore(storeName);
		const request = store.put(value);

		request.onsuccess = () => resolve();
		request.onerror = () => {
			reportWriteError(request.error);
			reject(request.error);
		};
	});
}

export async function putAllRecords<T>(
	storeName: string,
	values: T[],
	opts?: { silent?: boolean },
): Promise<void> {
	const db = await openDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(storeName, 'readwrite');
		const store = tx.objectStore(storeName);
		let settled = false;
		tx.oncomplete = () => resolve();
		tx.onerror = () => {
			if (settled) return;
			settled = true;
			if (!opts?.silent) reportWriteError(tx.error);
			else console.error('[idb] write failed:', storeName, tx.error);
			reject(tx.error);
		};
		for (let i = 0; i < values.length; i++) {
			try {
				store.put(values[i]);
			} catch (err) {
				settled = true;
				const row = values[i] as { id?: unknown; itemId?: unknown };
				const key = row?.id ?? row?.itemId ?? i;
				const message = `IndexedDB put failed in "${storeName}" (index ${i}, key ${String(key)}): ${err instanceof Error ? err.message : String(err)}`;
				console.error(`[idb] ${message}`, values[i]);
				try {
					tx.abort();
				} catch {
					/* already failing */
				}
				reject(new Error(message, { cause: err }));
				return;
			}
		}
	});
}

/** Count records in a live store without loading them. */
export async function countRecords(storeName: string): Promise<number> {
	const db = await openDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(storeName, 'readonly');
		const request = tx.objectStore(storeName).count();
		request.onsuccess = () => resolve(request.result);
		request.onerror = () => reject(request.error);
	});
}

/** The stores whose records you log, each with a `by_date` index (backup reminder, US-080). */
export const DATED_RECORD_STORES = [
	'sessions',
	'activities',
	'habitLogs',
	'healthReadings',
	'baselineLogs',
] as const;

/** The oldest and newest logging date across the dated stores, read from the ends of each index. */
export async function recordDateSpan(): Promise<{ first: string | null; newest: string | null }> {
	const db = await openDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction([...DATED_RECORD_STORES], 'readonly');
		let first: string | null = null;
		let newest: string | null = null;
		for (const name of DATED_RECORD_STORES) {
			const index = tx.objectStore(name).index('by_date');
			index.openKeyCursor(null, 'next').onsuccess = (e) => {
				const key = (e.target as IDBRequest<IDBCursor | null>).result?.key;
				if (typeof key === 'string' && (first === null || key < first)) first = key;
			};
			index.openKeyCursor(null, 'prev').onsuccess = (e) => {
				const key = (e.target as IDBRequest<IDBCursor | null>).result?.key;
				if (typeof key === 'string' && (newest === null || key > newest)) newest = key;
			};
		}
		tx.oncomplete = () => resolve({ first, newest });
		tx.onerror = () => reject(tx.error);
	});
}

/** Count records dated `from`–`to` (inclusive) in each store, via its `by_date` index. */
export async function countByDateRange(
	storeNames: readonly string[],
	from: string,
	to: string,
): Promise<Record<string, number>> {
	const db = await openDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction([...storeNames], 'readonly');
		const range = IDBKeyRange.bound(from, to);
		const counts: Record<string, number> = {};
		for (const name of storeNames) {
			const request = tx.objectStore(name).index('by_date').count(range);
			request.onsuccess = () => {
				counts[name] = request.result;
			};
		}
		tx.oncomplete = () => resolve(counts);
		tx.onerror = () => reject(tx.error);
	});
}

/**
 * Apply a QR window backup (US-058) in one transaction: in each `replace` store, delete
 * every record dated `from`–`to` and write the given records; in each `upsert` store,
 * put the given records. If any write fails the transaction aborts and nothing changes.
 */
export async function replaceDateRange(
	from: string,
	to: string,
	replace: Record<string, unknown[]>,
	upsert: Record<string, unknown[]>,
): Promise<void> {
	const db = await openDB();
	const storeNames = [...new Set([...Object.keys(replace), ...Object.keys(upsert)])];
	return new Promise((resolve, reject) => {
		const tx = db.transaction(storeNames, 'readwrite');
		const range = IDBKeyRange.bound(from, to);
		let failed = false;
		const fail = (err: unknown) => {
			if (failed) return;
			failed = true;
			try {
				tx.abort();
			} catch {
				/* already aborting */
			}
			console.error('[qr-receive] window write failed:', err);
			reject(err instanceof Error ? err : new Error('Could not write the backup.'));
		};
		tx.oncomplete = () => resolve();
		tx.onerror = () => fail(tx.error);
		tx.onabort = () => fail(tx.error ?? new Error('The write was aborted.'));

		for (const [name, records] of Object.entries(replace)) {
			const store = tx.objectStore(name);
			const keys = store.index('by_date').getAllKeys(range);
			keys.onsuccess = () => {
				try {
					for (const key of keys.result) store.delete(key);
					for (const record of records) store.put(record);
				} catch (err) {
					fail(err);
				}
			};
		}
		try {
			for (const [name, records] of Object.entries(upsert)) {
				const store = tx.objectStore(name);
				for (const record of records) store.put(record);
			}
		} catch (err) {
			fail(err);
		}
	});
}

async function removeRecord(storeName: string, key: string): Promise<void> {
	const db = await openDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(storeName, 'readwrite');
		const store = tx.objectStore(storeName);
		const request = store.delete(key);

		request.onsuccess = () => resolve();
		request.onerror = () => {
			reportWriteError(request.error);
			reject(request.error);
		};
	});
}

/**
 * Wipe every object store without deleting the database.
 * Prefer this over `deleteDatabase` — an open connection (this tab) blocks deletion
 * and was causing backup restore to fail with a generic mid-write error.
 */
export async function clearWorkoutData(): Promise<void> {
	const db = await openDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction([...ALL_STORE_NAMES], 'readwrite');
		for (const name of ALL_STORE_NAMES) {
			tx.objectStore(name).clear();
		}
		tx.oncomplete = () => resolve();
		tx.onerror = () => {
			reportWriteError(tx.error);
			reject(tx.error);
		};
	});
}

async function clearStores(storeNames: string[]): Promise<void> {
	const db = await openDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(storeNames, 'readwrite');
		for (const name of storeNames) {
			tx.objectStore(name).clear();
		}
		tx.oncomplete = () => resolve();
		tx.onerror = () => {
			reportWriteError(tx.error);
			reject(tx.error);
		};
	});
}

async function clearNonBuiltIn(storeName: string): Promise<void> {
	const all = await getAll<{ id: string; isBuiltIn: boolean }>(storeName);
	const customIds = all.filter((r) => !r.isBuiltIn).map((r) => r.id);
	if (customIds.length === 0) return;

	const db = await openDB();
	return new Promise((resolve, reject) => {
		const tx = db.transaction(storeName, 'readwrite');
		const store = tx.objectStore(storeName);
		for (const id of customIds) {
			store.delete(id);
		}
		tx.oncomplete = () => resolve();
		tx.onerror = () => {
			reportWriteError(tx.error);
			reject(tx.error);
		};
	});
}

export async function loadDebugSeedData(): Promise<void> {
	const { sessions, activities, habitLogs, healthReadings, baselines, baselineLogs } =
		generateDebugSeedData();
	await putAllRecords('sessions', sessions);
	await putAllRecords('activities', activities);
	await putAllRecords('habitLogs', habitLogs);
	await putAllRecords('healthReadings', healthReadings);
	await putAllRecords('baselines', baselines);
	await putAllRecords('baselineLogs', baselineLogs);

	const goalSample = generateGoalPlanSampleData();
	await pausePlansSupersededBySeed(goalSample.goalPlans);
	await putAllRecords('goalPlans', goalSample.goalPlans);
	await putAllRecords('programs', goalSample.programs);
	await putAllRecords('sessions', goalSample.sessions);
	activateSeededProgram(goalSample.activeProgramId);

	location.reload();
}

/**
 * The seed ships its own active plan, and exactly one plan is ever active (US-052),
 * so park whatever was running first. Otherwise `goalPlanStore.activePlan` picks the
 * first active record it finds while `activeProgramIds` points at the seeded program.
 */
async function pausePlansSupersededBySeed(seeded: GoalPlan[]): Promise<void> {
	const seededIds = new Set(seeded.map((p) => p.id));
	const existing = await getAll<GoalPlan>('goalPlans');
	const running = existing.filter((p) => p.status === 'active' && !seededIds.has(p.id));
	if (running.length === 0) return;

	const pausedAt = new Date().toISOString();
	await putAllRecords(
		'goalPlans',
		running.map((plan) => ({ ...plan, status: 'paused' as const, pausedAt })),
	);
}

/** Make the seeded program the one active plan — exactly one is ever active (US-052). */
function activateSeededProgram(programId: string): void {
	localStorage.setItem(STORAGE_KEYS.activeProgramIds, JSON.stringify([programId]));
}

export async function clearCustomExercises(): Promise<void> {
	await clearNonBuiltIn('items');
	location.reload();
}

export async function clearCustomPrograms(): Promise<void> {
	const [programs, plans] = await Promise.all([
		getAll<{ id: string; isBuiltIn: boolean }>('programs'),
		getAll<{ programId: string }>('goalPlans'),
	]);
	const goalProgramIds = new Set(plans.map((p) => p.programId));
	const customIds = programs
		.filter((r) => !r.isBuiltIn && !goalProgramIds.has(r.id))
		.map((r) => r.id);
	if (customIds.length > 0) {
		const db = await openDB();
		await new Promise<void>((resolve, reject) => {
			const tx = db.transaction('programs', 'readwrite');
			const store = tx.objectStore('programs');
			for (const id of customIds) store.delete(id);
			tx.oncomplete = () => resolve();
			tx.onerror = () => {
				reportWriteError(tx.error);
				reject(tx.error);
			};
		});
	}
	location.reload();
}

export async function clearWorkoutSessions(): Promise<void> {
	await clearStores(['sessions', 'itemLastUsed']);
	localStorage.removeItem(STORAGE_KEYS.activeSession);
	localStorage.removeItem(STORAGE_KEYS.activeProgramId);
	localStorage.removeItem(STORAGE_KEYS.activeProgramIds);
	location.reload();
}

export async function clearActivityLog(): Promise<void> {
	// The list of types resets with the log (US-062); initDB writes the starter types.
	await clearStores(['activities', 'activityTypes']);
	localStorage.removeItem(STORAGE_KEYS.lastActivityType);
	location.reload();
}

export async function clearHabitsData(): Promise<void> {
	await clearStores(['habits', 'habitLogs']);
	location.reload();
}

export async function clearHealthData(): Promise<void> {
	await clearStores(['healthReadings']);
	location.reload();
}

export async function clearBaselinesData(): Promise<void> {
	await clearStores(['baselines', 'baselineLogs']);
	location.reload();
}

/** Kept Year audits only (US-072). Habits, baselines, plans, and logs stay. */
export async function clearYearAudits(): Promise<void> {
	await clearStores(['yearAudits']);
	location.reload();
}

export async function clearGoalPlansData(): Promise<void> {
	const plans = await getAll<{ programId: string }>('goalPlans');
	const programIds = plans.map((p) => p.programId);
	const db = await openDB();
	await new Promise<void>((resolve, reject) => {
		const storeNames = programIds.length > 0 ? ['goalPlans', 'programs'] : ['goalPlans'];
		const tx = db.transaction(storeNames, 'readwrite');
		tx.objectStore('goalPlans').clear();
		if (programIds.length > 0) {
			const programs = tx.objectStore('programs');
			for (const id of programIds) programs.delete(id);
		}
		tx.oncomplete = () => resolve();
		tx.onerror = () => {
			reportWriteError(tx.error);
			reject(tx.error);
		};
	});
	// Drop backing programs from the active list if they were running.
	try {
		const raw = localStorage.getItem(STORAGE_KEYS.activeProgramIds);
		const ids: string[] = raw ? (JSON.parse(raw) as string[]) : [];
		if (Array.isArray(ids) && programIds.length > 0) {
			const drop = new Set(programIds);
			localStorage.setItem(
				STORAGE_KEYS.activeProgramIds,
				JSON.stringify(ids.filter((id) => !drop.has(id))),
			);
		}
	} catch {
		/* ignore */
	}
	location.reload();
}

export async function clearEverything(): Promise<void> {
	await clearWorkoutData();
	localStorage.removeItem(STORAGE_KEYS.activeSession);
	localStorage.removeItem(STORAGE_KEYS.activeProgramId);
	localStorage.removeItem(STORAGE_KEYS.activeProgramIds);
	location.reload();
}

async function upsertBuiltInRecords<T extends { id: string; isBuiltIn: boolean }>(
	storeName: string,
	existing: T[],
	builtIns: T[],
): Promise<void> {
	const byId = new Map(existing.map((r) => [r.id, r]));
	const toWrite = builtIns.filter((b) => {
		const cur = byId.get(b.id);
		return !cur || cur.isBuiltIn;
	});
	if (toWrite.length > 0) {
		await putAllRecords(storeName, toWrite);
	}
}

async function seedHabitsIfEmpty(): Promise<void> {
	const habits = await getAll<Habit>('habits');
	if (habits.length === 0) {
		await putAllRecords('habits', builtInHabits);
	}
}

/**
 * Make sure the list of activity types exists and each entry points to a type
 * (US-061, US-062). An empty list gets the starter types. An entry with no known type
 * id — from before v1.13.0, an older backup, or another device's QR backup — gets the
 * id of its old type or Other name, which joins the list once. Runs on each start.
 */
async function ensureActivityTypes(): Promise<void> {
	const now = new Date().toISOString();
	let types = await getAll<ActivityType>('activityTypes');
	if (types.length === 0) {
		types = starterTypes(now);
		await putAllRecords('activityTypes', types);
	}
	let activities = await getAll<ActivityLog>('activities');
	const upgrade = assignTypeIds(types, activities, generateId, now);
	if (upgrade.addedTypes.length > 0) await putAllRecords('activityTypes', upgrade.addedTypes);
	if (upgrade.changedActivities.length > 0) {
		await putAllRecords('activities', upgrade.changedActivities);
		const changed = new Map(upgrade.changedActivities.map((a) => [a.id, a]));
		activities = activities.map((a) => changed.get(a.id) ?? a);
	}

	// A QR window from another device can bring a second type of the same name.
	const dedupe = mergeDuplicateNames(upgrade.types, activities);
	if (dedupe.removedIds.length === 0) return;
	if (dedupe.movedActivities.length > 0) await putAllRecords('activities', dedupe.movedActivities);
	if (dedupe.changedTypes.length > 0) await putAllRecords('activityTypes', dedupe.changedTypes);
	for (const id of dedupe.removedIds) await removeRecord('activityTypes', id);
}

export async function initDB(): Promise<void> {
	const items = await getAll<Item>('items');
	await upsertBuiltInRecords('items', items, builtInItems);

	const programs = await getAll<Program>('programs');
	await upsertBuiltInRecords('programs', programs, builtInPrograms);

	await seedHabitsIfEmpty();
	await ensureActivityTypes();
}

export const db = {
	items: {
		getAll: () => getAll<Item>('items'),
		getOne: (id: string) => getOne<Item>('items', id),
		put: (item: Item) => putRecord('items', item),
		remove: (id: string) => removeRecord('items', id),
	},

	programs: {
		getAll: () => getAll<Program>('programs'),
		getOne: (id: string) => getOne<Program>('programs', id),
		put: (program: Program) => putRecord('programs', program),
		remove: (id: string) => removeRecord('programs', id),
	},

	sessions: {
		getAll: () => getAll<Session>('sessions'),
		getOne: (id: string) => getOne<Session>('sessions', id),
		put: (session: Session) => putRecord('sessions', session),
		delete: (id: string) => removeRecord('sessions', id),
	},

	itemLastUsed: {
		getAll: () => getAll<ItemLastUsed>('itemLastUsed'),
		get: (itemId: string) => getOne<ItemLastUsed>('itemLastUsed', itemId),
		put: (record: ItemLastUsed) => putRecord('itemLastUsed', record),
	},

	activities: {
		getAll: () => getAll<ActivityLog>('activities'),
		put: (activity: ActivityLog) => putRecord('activities', activity),
		putAll: (activities: ActivityLog[]) => putAllRecords('activities', activities),
		remove: (id: string) => removeRecord('activities', id),
	},

	activityTypes: {
		getAll: () => getAll<ActivityType>('activityTypes'),
		put: (type: ActivityType) => putRecord('activityTypes', type),
		putAll: (types: ActivityType[]) => putAllRecords('activityTypes', types),
		remove: (id: string) => removeRecord('activityTypes', id),
	},

	habits: {
		getAll: () => getAll<Habit>('habits'),
		put: (habit: Habit) => putRecord('habits', habit),
		remove: (id: string) => removeRecord('habits', id),
	},

	habitLogs: {
		getAll: () => getAll<HabitLog>('habitLogs'),
		put: (log: HabitLog) => putRecord('habitLogs', log),
		remove: (id: string) => removeRecord('habitLogs', id),
	},

	healthReadings: {
		getAll: () => getAll<HealthReading>('healthReadings'),
		put: (reading: HealthReading) => putRecord('healthReadings', reading),
		remove: (id: string) => removeRecord('healthReadings', id),
	},

	goalPlans: {
		getAll: () => getAll<GoalPlan>('goalPlans'),
		getOne: (id: string) => getOne<GoalPlan>('goalPlans', id),
		put: (plan: GoalPlan) => putRecord('goalPlans', plan),
		remove: (id: string) => removeRecord('goalPlans', id),
	},

	baselines: {
		getAll: () => getAll<Baseline>('baselines'),
		put: (baseline: Baseline) => putRecord('baselines', baseline),
		remove: (id: string) => removeRecord('baselines', id),
	},

	baselineLogs: {
		getAll: () => getAll<BaselineLog>('baselineLogs'),
		put: (log: BaselineLog) => putRecord('baselineLogs', log),
		remove: (id: string) => removeRecord('baselineLogs', id),
	},

	yearAudits: {
		getAll: () => getAll<YearAudit>('yearAudits'),
		put: (audit: YearAudit) => putRecord('yearAudits', audit),
	},
};
