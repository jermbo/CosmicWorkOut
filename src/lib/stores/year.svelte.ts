import { programStore } from './program.svelte';
import { habitStore } from './habits.svelte';
import { activityStore } from './activities.svelte';
import { healthStore } from './health.svelte';
import { baselineStore } from './baselines.svelte';
import { prefsStore } from './prefs.svelte';
import { logDates, type WrapLogs, type WrapToggles } from '#lib/year/wrap';

/**
 * The logs and toggles that Year home and Year wrap read (US-070). Nothing is stored:
 * both are derived from the stores, so a wrap opened again shows today's numbers.
 */
class YearStore {
	toggles = $derived<WrapToggles>({
		practice: prefsStore.practiceEnabled,
		habits: prefsStore.habitsEnabled,
		activity: prefsStore.activityLogEnabled,
		health: prefsStore.healthMetricsEnabled,
		baselines: prefsStore.baselinesEnabled,
	});

	logs = $derived<WrapLogs>({
		sessions: programStore.sessions,
		items: programStore.items,
		weightUnit: prefsStore.weightUnit,
		habits: habitStore.habits,
		habitLogs: habitStore.logs,
		activities: activityStore.activities,
		activityTypes: activityStore.types,
		healthReadings: healthStore.readings,
		baselineLogs: baselineStore.logs,
	});

	/** The dates of every record of a tracker that is on. */
	dates = $derived(logDates(this.logs, this.toggles));
}

export const yearStore = new YearStore();
