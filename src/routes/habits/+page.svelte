<script lang="ts">
	import { APP_NAME } from '#lib/app';
	import { resolve } from '$app/paths';
	import type { Habit } from '#lib/db/types';
	import { MOOD_SCALE } from '#lib/db/types';
	import { habitStore } from '#lib/stores/habits.svelte';
	import { loggingContext } from '#lib/stores/loggingContext.svelte';
	import { formatMoodValue } from '#lib/habits';
	import { minuteUnitLabel } from '#lib/format';
	import HabitCard from '#lib/components/HabitCard.svelte';
	import ValueDialog from '#lib/components/ValueDialog.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import { prefsStore } from '#lib/stores/prefs.svelte';
	import { redirectWhenDisabled } from '#lib/featureGate.svelte';

	redirectWhenDisabled(() => prefsStore.habitsEnabled);

	const NICE_STEPS = [1, 2, 5, 10, 25, 50, 100, 250, 500];

	let contextDate = $derived(loggingContext.date);

	function getStep(habit: Habit): number {
		if (habit.type === 'minutes') return 5;
		const goal = habit.dailyGoal ?? 10;
		const raw = goal / 10;
		return NICE_STEPS.find((s) => s >= raw) ?? 1;
	}

	function getMoodLabel(value: number): string {
		return formatMoodValue(value);
	}

	const MOOD_SCALE_ASC = [...MOOD_SCALE].reverse();

	let moodHabit = $derived(habitStore.habits.find((h) => h.type === 'mood'));

	let currentMoodValue = $derived.by(() => {
		if (!moodHabit) return null;
		const log = habitStore.getLog(moodHabit.id, contextDate);
		if (log !== undefined) return log.value;
		return null;
	});

	function signPrefix(value: number | null): string {
		if (value !== null && value > 0) return '+';
		return '';
	}

	function exactUnit(): string {
		if (!exactTarget) return '';
		if (exactTarget.type === 'minutes') return minuteUnitLabel();
		return exactTarget.unit || '';
	}

	async function setMoodDirect(value: number) {
		if (!moodHabit) return;
		if (currentMoodValue === value) {
			await habitStore.correctValue(moodHabit.id, 0, contextDate);
		} else {
			await habitStore.logMood(moodHabit.id, value, contextDate);
		}
	}

	let gridHabits = $derived(habitStore.activeHabits.filter((h) => h.type !== 'mood'));

	async function handleAdd(habit: Habit) {
		const current = habitStore.valueFor(habit, contextDate);
		await habitStore.correctValue(habit.id, current + getStep(habit), contextDate);
	}

	async function handleSubtract(habit: Habit) {
		const current = habitStore.valueFor(habit, contextDate);
		await habitStore.correctValue(habit.id, Math.max(0, current - getStep(habit)), contextDate);
	}

	async function handleToggle(habit: Habit) {
		await habitStore.toggle(habit.id, contextDate);
	}

	let exactTarget = $state<Habit | null>(null);

	function openExact(habit: Habit) {
		exactTarget = habit;
	}

	async function saveExact(value: number) {
		if (!exactTarget) return;
		if (exactTarget.type === 'minutes') {
			await habitStore.setMinutes(exactTarget.id, value, contextDate);
		} else {
			await habitStore.correctValue(exactTarget.id, value, contextDate);
		}
	}
</script>

<svelte:head>
	<title>Habits — {APP_NAME}</title>
</svelte:head>

<div class="page page--wide habits-page">
	<PageHeader
		title="Daily check-in"
		showBack
		showMoodDots
	/>

	{#if moodHabit}
		<section class="mood-section">
			<div class="mood-section__header">
				<span
					class="mood-section__title"
					id="mood-label">Mood</span
				>
				{#if currentMoodValue !== null}
					<span
						class="mood-section__result"
						class:mood-result--pos={currentMoodValue > 0}
						class:mood-result--neg={currentMoodValue < 0}
						aria-live="polite"
					>
						{getMoodLabel(currentMoodValue)}
						<span class="mood-section__score">{signPrefix(currentMoodValue)}{currentMoodValue}</span
						>
					</span>
				{:else}
					<span
						class="mood-section__empty"
						aria-live="polite">Select below</span
					>
				{/if}
			</div>
			<fieldset
				class="mood-scale"
				aria-labelledby="mood-label"
			>
				<legend class="sr-only">How are you feeling? (use arrow keys to navigate)</legend>
				{#each MOOD_SCALE_ASC as item (item.value)}
					<label
						class="mood-scale__item"
						class:mood-scale__item--pos={item.value > 0}
						class:mood-scale__item--neg={item.value < 0}
						class:mood-scale__item--selected={currentMoodValue === item.value}
						title={item.label}
					>
						<input
							class="sr-only"
							type="radio"
							name="mood"
							value={item.value}
							checked={currentMoodValue === item.value}
							onchange={() => setMoodDirect(item.value)}
							aria-label="{item.label} ({signPrefix(item.value)}{item.value})"
						/>
						{signPrefix(item.value)}{item.value}
					</label>
				{/each}
			</fieldset>
		</section>
	{/if}

	{#if gridHabits.length === 0}
		<div class="empty-state">
			<p>No habits configured.</p>
			<a href={resolve('/settings/habits')}>Go to Settings to add habits</a>
		</div>
	{:else}
		<div class="habit-grid">
			{#each gridHabits as habit (habit.id)}
				<HabitCard
					{habit}
					value={habitStore.valueFor(habit, contextDate)}
					pct={habitStore.progressPct(habit, contextDate)}
					done={habitStore.isComplete(habit, contextDate)}
					step={getStep(habit)}
					onadd={() => handleAdd(habit)}
					onsubtract={() => handleSubtract(habit)}
					ontoggle={() => handleToggle(habit)}
					oneditexact={() => openExact(habit)}
				/>
			{/each}
		</div>
	{/if}
</div>

{#if exactTarget}
	<ValueDialog
		title={exactTarget.name}
		unit={exactUnit()}
		initialValue={habitStore.valueFor(exactTarget, contextDate)}
		onsave={saveExact}
		onclose={() => (exactTarget = null)}
	/>
{/if}

<style>
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--space-3);
		padding-block: var(--space-12);
		text-align: center;
		color: var(--color-text-secondary);

		a {
			color: var(--color-accent-text);
			font-weight: 600;
		}
	}

	.habit-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
		gap: var(--card-gap);
		padding-inline-end: var(--press-offset);
		padding-block-end: var(--press-offset);
	}

	/* Cards drop in one after another (up to 8 staggered steps). */
	.habit-grid > :global(*) {
		animation: card-drop 340ms cubic-bezier(0.2, 0.9, 0.3, 1.15) both;
	}

	.habit-grid > :global(:nth-child(2)) {
		animation-delay: 50ms;
	}
	.habit-grid > :global(:nth-child(3)) {
		animation-delay: 100ms;
	}
	.habit-grid > :global(:nth-child(4)) {
		animation-delay: 150ms;
	}
	.habit-grid > :global(:nth-child(5)) {
		animation-delay: 200ms;
	}
	.habit-grid > :global(:nth-child(6)) {
		animation-delay: 250ms;
	}
	.habit-grid > :global(:nth-child(7)) {
		animation-delay: 300ms;
	}
	.habit-grid > :global(:nth-child(n + 8)) {
		animation-delay: 350ms;
	}

	@keyframes card-drop {
		from {
			opacity: 0;
			transform: translateY(-16px);
		}
	}

	.mood-section {
		background: var(--color-ink);
		border: var(--rule) solid var(--color-paper);
		padding: var(--space-3);
		margin-block-end: var(--space-5);
	}

	.mood-section__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin-block-end: var(--space-3);
	}

	.mood-section__title {
		font-size: 0.6875rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-text-muted);
	}

	.mood-section__result {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		font-family: var(--font-display);
		font-size: 1rem;
		font-weight: 900;
		text-transform: uppercase;
		color: var(--color-text-primary);
	}

	.mood-result--pos {
		color: var(--color-mood-good-text);
	}
	.mood-result--neg {
		color: var(--color-mood-bad-text);
	}

	.mood-section__score {
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
		opacity: 0.7;
	}

	.mood-section__empty {
		font-size: 0.8125rem;
		color: var(--color-text-muted);
	}

	/* One ruled strip; the chosen value is filled ink-on-hue. */
	.mood-scale {
		display: flex;
		min-inline-size: 0;
		border: var(--rule) solid var(--color-paper);
		padding: 0;
		margin: 0;
	}

	.mood-scale__item {
		flex: 1;
		block-size: 48px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: transparent;
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		font-weight: 700;
		color: var(--color-text-muted);
		cursor: pointer;
		user-select: none;

		& + & {
			border-inline-start: var(--rule-thin) solid var(--color-border);
		}

		&.mood-scale__item--pos {
			color: var(--color-mood-good-text);
		}

		&.mood-scale__item--neg {
			color: var(--color-mood-bad-text);
		}

		&.mood-scale__item--selected {
			color: var(--color-ink);
			font-size: 0.8125rem;
			font-weight: 800;
		}

		&.mood-scale__item--pos.mood-scale__item--selected {
			background: var(--color-mood-good);
		}
		&:not(.mood-scale__item--pos):not(.mood-scale__item--neg).mood-scale__item--selected {
			background: var(--color-text-muted);
		}
		&.mood-scale__item--neg.mood-scale__item--selected {
			background: var(--color-mood-bad);
		}

		&:has(input:focus-visible) {
			outline: 2px solid var(--color-accent);
			outline-offset: 2px;
		}

		&:active {
			background: var(--color-paper);
			color: var(--color-ink);
		}
	}
</style>
