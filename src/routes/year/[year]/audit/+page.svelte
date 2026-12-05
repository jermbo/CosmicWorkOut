<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { todayIso } from '#lib/date';
	import type { Baseline, Habit } from '#lib/db/types';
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
	import HabitForm from '#lib/components/HabitForm.svelte';
	import BaselineForm from '#lib/components/BaselineForm.svelte';
	import { markSeasonOpened } from '#lib/mascot/seasonFlags';
	import SegmentedControl from '#lib/components/SegmentedControl.svelte';
	import SettingsRow from '#lib/components/SettingsRow.svelte';
	import SettingsGroup from '#lib/components/SettingsGroup.svelte';
	import SettingsToggleRow from '#lib/components/SettingsToggleRow.svelte';

	/*
	 * Year audit: guided walk through habits, baselines, and workout goal.
	 * Habits and baselines edit in place (HabitForm / BaselineForm). Workout goal
	 * still opens the plan / new-plan screens — those flows are multi-step wizards.
	 */
	let year = $derived(Number(page.params.year));
	let open = $derived(/^\d{4}$/.test(page.params.year ?? '') && canRunAudit(year, todayIso()));
	let kept = $derived(open ? yearAuditStore.keptFor(year) : undefined);

	$effect(() => {
		if (open) markSeasonOpened('audit', year, todayIso());
	});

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
	let habitFormOpen = $state(false);
	let editingHabit = $state<Habit | null>(null);
	let baselineFormOpen = $state(false);
	let editingBaseline = $state<Baseline | null>(null);

	function openNewHabit(): void {
		editingHabit = null;
		habitFormOpen = true;
		if (habitsChoice === 'keep') yearAuditStore.choose('habits', 'add');
	}

	function openEditHabit(habit: Habit): void {
		editingHabit = habit;
		habitFormOpen = true;
		if (habitsChoice === 'keep') yearAuditStore.choose('habits', 'tweak');
	}

	function openNewBaseline(): void {
		editingBaseline = null;
		baselineFormOpen = true;
		if (baselinesChoice === 'keep') yearAuditStore.choose('baselines', 'add');
	}

	function openEditBaseline(baseline: Baseline): void {
		editingBaseline = baseline;
		baselineFormOpen = true;
		if (baselinesChoice === 'keep') yearAuditStore.choose('baselines', 'tweak');
	}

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
					<p class="audit__msg">Habits are off. Turn them on here to review or add some.</p>
					<SettingsGroup title="Habits">
						<SettingsToggleRow
							label="Habits"
							description="Daily check-in for mood, water, and more."
							checked={prefsStore.habitsEnabled}
							onchange={(v) => prefsStore.setHabitsEnabled(v)}
						/>
					</SettingsGroup>
				{:else}
					{#if habits.length > 0}
						<ul class="audit__list">
							{#each habits as habit (habit.id)}
								<li>
									<button
										type="button"
										class="audit__item"
										onclick={() => openEditHabit(habit)}
									>
										<span class="audit__item-main">
											{habit.name}{habit.dailyGoal !== undefined
												? ` · goal ${habit.dailyGoal}${habit.unit ? ` ${habit.unit}` : ''}`
												: ''}
										</span>
										<span class="audit__item-action">Edit</span>
									</button>
								</li>
							{/each}
						</ul>
					{:else}
						<p class="audit__msg">You have no habits yet. Add one below.</p>
					{/if}
					<div class="audit__inline-actions">
						<Button
							variant="ghost"
							onclick={openNewHabit}>Add habit</Button
						>
					</div>
					<SegmentedControl
						label="For this year"
						options={HABITS_OPTIONS}
						value={habitsChoice}
						onchange={(v) => yearAuditStore.choose('habits', v)}
					/>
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
					<p class="audit__msg">Baselines are off. Turn them on here to review or add some.</p>
					<SettingsGroup title="Baselines">
						<SettingsToggleRow
							label="Baselines"
							description="Daily floors you set for yourself."
							checked={prefsStore.baselinesEnabled}
							onchange={(v) => prefsStore.setBaselinesEnabled(v)}
						/>
					</SettingsGroup>
				{:else}
					{#if baselines.length > 0}
						<ul class="audit__list">
							{#each baselines as baseline (baseline.id)}
								<li>
									<button
										type="button"
										class="audit__item"
										onclick={() => openEditBaseline(baseline)}
									>
										<span class="audit__item-main">
											{baseline.name}
											<span class="audit__sub">
												{baseline.metrics
													.filter((m) => !m.removed)
													.map(describeMetric)
													.join(' · ')}
											</span>
										</span>
										<span class="audit__item-action">Edit</span>
									</button>
								</li>
							{/each}
						</ul>
					{:else}
						<p class="audit__msg">You have no baselines yet. Add one below.</p>
					{/if}
					<div class="audit__inline-actions">
						<Button
							variant="ghost"
							onclick={openNewBaseline}>Add baseline</Button
						>
					</div>
					<SegmentedControl
						label="For this year"
						options={BASELINES_OPTIONS}
						value={baselinesChoice}
						onchange={(v) => yearAuditStore.choose('baselines', v)}
					/>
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
					<p class="audit__msg">Workout is off. Turn it on to set or check a plan goal.</p>
					<SettingsGroup title="Workout">
						<SettingsToggleRow
							label="Workout"
							description="Structured plans and sessions."
							checked={prefsStore.practiceEnabled}
							onchange={(v) => prefsStore.setPracticeEnabled(v)}
						/>
					</SettingsGroup>
				{:else}
					{#if plan}
						<ul class="audit__list">
							<li>
								<div class="audit__item audit__item--static">
									<span class="audit__item-main">
										{focusName}
										<span class="audit__sub">{weightLabel()} · {plan.name}</span>
									</span>
								</div>
							</li>
						</ul>
					{:else}
						<p class="audit__msg">You have no workout goal yet.</p>
					{/if}
					<SegmentedControl
						label="For this year"
						options={goalOptions}
						value={goalChoice}
						onchange={(v) => yearAuditStore.choose('goal', v)}
					/>
					{#if goalChoice === 'change' || goalChoice === 'set'}
						<p class="audit__msg">
							A plan with a goal is a short wizard. It opens here, and you can come back to Keep
							this when you are done.
						</p>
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
					<li>
						<div class="audit__item audit__item--static">
							<span class="audit__item-main"
								>Habits <span class="audit__sub">{HABITS_CHOICE_LABEL[habitsChoice]}</span></span
							>
						</div>
					</li>
					<li>
						<div class="audit__item audit__item--static">
							<span class="audit__item-main"
								>Baselines
								<span class="audit__sub">{BASELINES_CHOICE_LABEL[baselinesChoice]}</span></span
							>
						</div>
					</li>
					<li>
						<div class="audit__item audit__item--static">
							<span class="audit__item-main"
								>Workout goal <span class="audit__sub">{GOAL_CHOICE_LABEL[goalChoice]}</span
								></span
							>
						</div>
					</li>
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

{#if habitFormOpen}
	<HabitForm
		editing={editingHabit}
		onclose={() => {
			habitFormOpen = false;
			editingHabit = null;
		}}
	/>
{/if}

{#if baselineFormOpen}
	<BaselineForm
		editing={editingBaseline}
		onclose={() => {
			baselineFormOpen = false;
			editingBaseline = null;
		}}
	/>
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
		font-size: clamp(1.75rem, 8vw, 2.5rem);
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
		max-inline-size: 40ch;
		margin-block-end: var(--space-4);
	}

	.audit__list {
		list-style: none;
		padding: 0;
		margin-block-end: var(--space-3);
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.audit__item {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		inline-size: 100%;
		padding: var(--space-3) var(--space-4);
		border: var(--rule) solid var(--color-paper);
		background: transparent;
		color: inherit;
		font: inherit;
		font-weight: 700;
		text-align: start;
		cursor: pointer;
	}

	.audit__item--static {
		cursor: default;
	}

	.audit__item-main {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		min-inline-size: 0;
	}

	.audit__item-action {
		flex-shrink: 0;
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-accent-text);
	}

	.audit__sub {
		font-size: 0.8125rem;
		font-weight: 400;
		color: var(--color-text-secondary);
	}

	.audit__inline-actions {
		display: flex;
		gap: var(--space-3);
		margin-block-end: var(--space-4);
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
