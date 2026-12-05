import { db } from '#lib/db/database';
import {
	buildSnapshot,
	keepAudit,
	keptAuditFor,
	type AuditChoices,
	type YearAudit,
} from '#lib/year/audit';
import { habitStore } from './habits.svelte';
import { baselineStore } from './baselines.svelte';
import { goalPlanStore } from './goalPlans.svelte';
import { programStore } from './program.svelte';
import { prefsStore } from './prefs.svelte';

/**
 * Kept Year audits (US-071) and the choices of the audit that is in progress. The draft
 * lives in memory only: leaving the flow without Keep this stores nothing. A reload ends
 * it. Live edits made through deep links go to their own stores and always stick.
 */
class YearAuditStore {
	audits = $state<YearAudit[]>([]);
	loaded = $state(false);

	/** The year of the audit in progress, and what was chosen so far. */
	draftYear = $state<number | null>(null);
	draft = $state<AuditChoices>({});

	async load(): Promise<void> {
		this.audits = (await db.yearAudits.getAll()).sort((a, b) => b.year - a.year);
		this.loaded = true;
	}

	keptFor(year: number): YearAudit | undefined {
		return keptAuditFor(this.audits, year);
	}

	/** Start a fresh draft for a year. A draft of another year is dropped. */
	startDraft(year: number): void {
		this.draftYear = year;
		this.draft = {};
	}

	/** Keep the draft of a year already in progress (coming back from a deep link). */
	resumeDraft(year: number): void {
		if (this.draftYear !== year) this.startDraft(year);
	}

	choose<K extends keyof AuditChoices>(step: K, choice: AuditChoices[K]): void {
		this.draft = { ...this.draft, [step]: choice };
	}

	/** Save the snapshot of the live trackers and the draft; one record per year. */
	async keep(year: number): Promise<YearAudit> {
		const itemNames = new Map(programStore.items.map((i) => [i.id, i.name]));
		const audit = buildSnapshot({
			year,
			keptAt: new Date().toISOString(),
			choices: this.draft,
			habits: prefsStore.habitsEnabled ? habitStore.habits : [],
			baselines: prefsStore.baselinesEnabled ? baselineStore.baselines : [],
			plan: prefsStore.practiceEnabled ? goalPlanStore.activePlan : null,
			itemNames,
			weightUnit: prefsStore.weightUnit,
		});
		await db.yearAudits.put(audit);
		this.audits = keepAudit(this.audits, audit);
		this.draftYear = null;
		this.draft = {};
		return audit;
	}
}

export const yearAuditStore = new YearAuditStore();
