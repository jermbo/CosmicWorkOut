<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { todayIso } from '#lib/date';
	import { habitStore } from '#lib/stores/habits.svelte';
	import { baselineStore } from '#lib/stores/baselines.svelte';
	import { goalPlanStore } from '#lib/stores/goalPlans.svelte';
	import { programStore } from '#lib/stores/program.svelte';
	import { prefsStore } from '#lib/stores/prefs.svelte';
	import { yearAuditStore } from '#lib/stores/yearAudits.svelte';
	import {
		AUDIT_STEPS,
		BASELINES_CHOICE_LABEL,
		GOAL_CHOICE_LABEL,
		HABITS_CHOICE_LABEL,
		canRunAudit,
		defaultGoalChoice,
		describeMetric,
		type AuditStep,
		type BaselinesChoice,
		type GoalChoice,
		type HabitsChoice,
	} from '#lib/year/audit';
	import Button from '#lib/components/Button.svelte';
	import { markSeasonOpened } from '#lib/mascot/seasonFlags';
	import SegmentedControl from '#lib/components/SegmentedControl.svelte';
	import SettingsRow from '#lib/components/SettingsRow.svelte';
	import SettingsGroup from '#lib/components/SettingsGroup.svelte';

	/*
	 * Year audit (US-071): a guided walk through habits, baselines, and the workout goal.
	 * It is a helper — it enforces nothing. Changing something opens the real Settings or
	 * plan screen, and those edits stick whether or not you Keep this. The choices live in
	 * memory until Keep this; leaving stores no audit record.
	 */
	let year = $derived(Number(page.params.year));
	let open = $derived(/^\d{4}$/.test(page.params.year ?? '') && canRunAudit(year, todayIso()));
	let kept = $derived(open ? yearAuditStore.keptFor(year) : undefined);

	// Opening the audit for the new year in January quiets the star's nudge (US-073 2c).
	$effect(() => {
		if (open) markSeasonOpened('audit', year, todayIso());
	});

	// A fresh audit starts from Year home; a trip to Settings and back keeps the choices.
	$effect(() => {
		if (open) yearAuditStore.resumeDraft(year);
	});

	let step = $derived.by<AuditStep>(() => {
		const asked = page.url.searchParams.get('step');
		return (AUDIT_STEPS as readonly string[]).includes(asked ?? '')
			? (asked as AuditStep)
			: 'habits';
	});
	let stepIndex = $derived(AUDIT_STEPS.indexOf(step));

	function go(to: AuditStep): void {
		const base = resolve('/year/[year]/audit', { year: String(year) });
		// eslint-disable-next-line svelte/no-navigation-without-resolve -- base is resolved above
		void goto(`${base}?step=${to}`);
	}

	function next(): void {
		const to = AUDIT_STEPS[stepIndex + 1];
		if (to) go(to);
	}

	function back(): void {
		if (stepIndex > 0) go(AUDIT_STEPS[stepIndex - 1]);
		else void goto(resolve('/year'));
	}

	// ── What each step shows ─────────────────────────────────
	let habits = $derived(habitStore.trackableHabits);
	let baselines = $derived(baselineStore.activeBaselines);
	let plan = $derived(goalPlanStore.activePlan);
	let focusName = $derived(
		plan ? (programStore.getItemById(plan.focusItemId)?.name ?? plan.name) : '',
	);

	let habitsChoice = $derived(yearAuditStore.draft.habits ?? 'keep');
	let baselinesChoice = $derived(yearAuditStore.draft.baselines ?? 'keep');
	let goalChoice = $derived(yearAuditStore.draft.goal ?? defaultGoalChoice(plan));

	const HABITS_OPTIONS = (Object.keys(HABITS_CHOICE_LABEL) as HabitsChoice[]).map((value) => ({
		value,
		label: HABITS_CHOICE_LABEL[value],
	}));
	const BASELINES_OPTIONS = (Object.keys(BASELINES_CHOICE_LABEL) as BaselinesChoice[]).map(
		(value) => ({ value, label: BASELINES_CHOICE_LABEL[value] }),
	);
	let goalOptions = $derived(
		(plan ? (['on-track', 'change'] as GoalChoice[]) : (['set'] as GoalChoice[])).map((value) => ({
			value,
			label: GOAL_CHOICE_LABEL[value],
		})),
	);

	let goalLink = $derived(
		plan && goalChoice === 'change'
			? resolve('/workout/plan/[id]', { id: plan.programId })
			: resolve('/workout/new'),
	);
	let goalLinkLabel = $derived(plan ? 'Open this plan' : 'Make a plan with a goal');

	let keeping = $state(false);

	async function keep(): Promise<void> {
		if (keeping) return;
		keeping = true;
		try {
			await yearAuditStore.keep(year);
			await goto(resolve('/year/[year]/audit/kept', { year: String(year) }));
		} finally {
			keeping = false;
		}
	}

	function weightLabel(): string {
		if (!plan) return '';
		return `${plan.goal.weight} ${prefsStore.weightUnit} × ${plan.goal.reps}`;
	}
</script>

<svelte:head>
	<title>{open ? `${year} Year audit` : 'Year audit'} — CosmicWorkOut</title>
</svelte:head>

{#if !open}
	<div class="page audit-closed">
		<h1 class="audit__title">Year audit</h1>
		<p class="audit__msg">
			Year audit runs for this year, and for next year in December. There is no Year audit to run
			for {page.params.year}.
		</p>
		<div class="audit__actions">
			{#if yearAuditStore.keptFor(year)}
				<Button onclick={() => goto(resolve('/year/[year]/audit/kept', { year: String(year) }))}
					>View kept audit</Button
				>
			{/if}
			<Button
				variant="ghost"
				onclick={() => goto(resolve('/year'))}>Year home</Button
			>
		</div>
	</div>
{:else}
	<div class="page audit">
		<header class="audit__header">
			<p class="audit__eyebrow">
				{year} · Step {stepIndex + 1} of {AUDIT_STEPS.length}
			</p>
			<h1 class="audit__title">Year audit</h1>
			<a
				class="audit__leave"
				href={resolve('/year')}>Leave without keeping</a
			>
		</header>

		{#if step === 'habits'}
			<section aria-labelledby="audit-step-title">
				<h2
					class="audit__step"
					id="audit-step-title"
				>
					Habits
				</h2>
				{#if !prefsStore.habitsEnabled}
					<p class="audit__msg">Habits are off. You can turn them on in Settings.</p>
					<SettingsGroup title="Change">
						<SettingsRow
							href="/settings/habits"
							label="Open Habits settings"
						/>
					</SettingsGroup>
				{:else}
					{#if habits.length > 0}
						<ul class="audit__list">
							{#each habits as habit (habit.id)}
								<li>
									{habit.name}{habit.dailyGoal !== undefined
										? ` · goal ${habit.dailyGoal}${habit.unit ? ` ${habit.unit}` : ''}`
										: ''}
								</li>
							{/each}
						</ul>
					{:else}
						<p class="audit__msg">You have no habits yet.</p>
					{/if}
					<SegmentedControl
						label="Habits"
						options={HABITS_OPTIONS}
						value={habitsChoice}
						onchange={(v) => yearAuditStore.choose('habits', v)}
					/>
					{#if habitsChoice !== 'keep'}
						<SettingsGroup title={habitsChoice === 'add' ? 'Add' : 'Tweak'}>
							<SettingsRow
								href="/settings/habits"
								label="Open Habits settings"
							/>
						</SettingsGroup>
					{/if}
				{/if}
			</section>
		{:else if step === 'baselines'}
			<section aria-labelledby="audit-step-title">
				<h2
					class="audit__step"
					id="audit-step-title"
				>
					Baselines
				</h2>
				{#if !prefsStore.baselinesEnabled}
					<p class="audit__msg">Baselines are off. You can turn them on in Settings.</p>
					<SettingsGroup title="Change">
						<SettingsRow
							href="/settings/baselines"
							label="Open Baselines settings"
						/>
					</SettingsGroup>
				{:else}
					{#if baselines.length > 0}
						<ul class="audit__list">
							{#each baselines as baseline (baseline.id)}
								<li>
									{baseline.name}
									<span class="audit__sub">
										{baseline.metrics
											.filter((m) => !m.removed)
											.map(describeMetric)
											.join(' · ')}
									</span>
								</li>
							{/each}
						</ul>
					{:else}
						<p class="audit__msg">You have no baselines yet.</p>
					{/if}
					<SegmentedControl
						label="Baselines"
						options={BASELINES_OPTIONS}
						value={baselinesChoice}
						onchange={(v) => yearAuditStore.choose('baselines', v)}
					/>
					{#if baselinesChoice !== 'keep'}
						<SettingsGroup title={baselinesChoice === 'add' ? 'Add' : 'Tweak'}>
							<SettingsRow
								href="/settings/baselines"
								label="Open Baselines settings"
							/>
						</SettingsGroup>
					{/if}
				{/if}
			</section>
		{:else if step === 'goal'}
			<section aria-labelledby="audit-step-title">
				<h2
					class="audit__step"
					id="audit-step-title"
				>
					Workout goal
				</h2>
				{#if !prefsStore.practiceEnabled}
					<p class="audit__msg">Workout is off. You can turn it on in Settings.</p>
					<SettingsGroup title="Change">
						<SettingsRow
							href="/settings/workout"
							label="Open Workout settings"
						/>
					</SettingsGroup>
				{:else}
					{#if plan}
						<ul class="audit__list">
							<li>
								{focusName}
								<span class="audit__sub">{weightLabel()} · {plan.name}</span>
							</li>
						</ul>
					{:else}
						<p class="audit__msg">You have no workout goal yet.</p>
					{/if}
					<SegmentedControl
						label="Workout goal"
						options={goalOptions}
						value={goalChoice}
						onchange={(v) => yearAuditStore.choose('goal', v)}
					/>
					{#if goalChoice === 'change' || goalChoice === 'set'}
						<SettingsGroup title={goalChoice === 'set' ? 'Set' : 'Change'}>
							<SettingsRow
								href={goalLink}
								label={goalLinkLabel}
							/>
						</SettingsGroup>
					{/if}
				{/if}
			</section>
		{:else}
			<section aria-labelledby="audit-step-title">
				<h2
					class="audit__step"
					id="audit-step-title"
				>
					Keep this
				</h2>
				<p class="audit__msg">
					Keep this saves what you see here, so that you can read it again later. It is a snapshot,
					not a promise. {#if kept}Keeping it again replaces the {year} audit that you kept.{/if}
				</p>
				<ul class="audit__list">
					<li>Habits <span class="audit__sub">{HABITS_CHOICE_LABEL[habitsChoice]}</span></li>
					<li>
						Baselines <span class="audit__sub">{BASELINES_CHOICE_LABEL[baselinesChoice]}</span>
					</li>
					<li>Workout goal <span class="audit__sub">{GOAL_CHOICE_LABEL[goalChoice]}</span></li>
				</ul>
				<div class="audit__actions">
					<Button
						onclick={keep}
						disabled={keeping}>Keep this</Button
					>
				</div>
			</section>
		{/if}

		<footer class="audit__actions audit__actions--nav">
			<Button
				variant="ghost"
				onclick={back}
				grow>Back</Button
			>
			{#if step !== 'keep'}
				<Button
					onclick={next}
					grow>Next</Button
				>
			{:else}
				<Button
					variant="ghost"
					onclick={() => goto(resolve('/year'))}
					grow>Leave</Button
				>
			{/if}
		</footer>
	</div>
{/if}

<style>
	.audit__header {
		margin-block-end: var(--space-6);
		padding-block-end: var(--space-2);
		border-block-end: var(--rule) solid var(--color-paper);
	}

	.audit__eyebrow {
		font-size: 0.6875rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--color-text-muted);
		margin-block-end: var(--space-1);
	}

	.audit__title {
		font-family: var(--font-display);
		text-transform: uppercase;
		font-size: 2.5rem;
		font-weight: 900;
		letter-spacing: -0.04em;
		line-height: 0.9;
	}

	.audit__leave {
		display: inline-block;
		margin-block-start: var(--space-3);
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-text-muted);
	}

	.audit__step {
		font-family: var(--font-display);
		text-transform: uppercase;
		font-size: 1.5rem;
		font-weight: 800;
		margin-block-end: var(--space-3);
	}

	.audit__msg {
		font-size: 0.9375rem;
		line-height: 1.5;
		color: var(--color-text-secondary);
		max-inline-size: 36ch;
		margin-block-end: var(--space-4);
	}

	.audit__list {
		list-style: none;
		padding: 0;
		margin-block-end: var(--space-4);
		display: flex;
		flex-direction: column;
		gap: var(--space-2);

		& li {
			display: flex;
			flex-direction: column;
			padding: var(--space-3) var(--space-4);
			border: var(--rule) solid var(--color-paper);
			font-weight: 700;
		}
	}

	.audit__sub {
		font-size: 0.8125rem;
		font-weight: 400;
		color: var(--color-text-secondary);
	}

	.audit section :global(.segmented) {
		margin-block-end: var(--space-4);
	}

	.audit__actions {
		display: flex;
		gap: var(--space-3);
		margin-block-end: var(--space-4);
	}

	.audit__actions--nav {
		margin-block-start: var(--space-6);
	}

	.audit-closed {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-4);
	}
</style>
