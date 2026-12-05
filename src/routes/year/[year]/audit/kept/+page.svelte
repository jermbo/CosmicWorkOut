<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { todayIso, formatShortDate, toLocalIso } from '#lib/date';
	import { yearAuditStore } from '#lib/stores/yearAudits.svelte';
	import {
		BASELINES_CHOICE_LABEL,
		GOAL_CHOICE_LABEL,
		HABITS_CHOICE_LABEL,
		canRunAudit,
		describeHabit,
		describeMetric,
	} from '#lib/year/audit';
	import Button from '#lib/components/Button.svelte';

	/*
	 * A kept Year audit (US-071): read-only. It shows what was saved when the user tapped
	 * Keep this. It never reads the live trackers, so deleting a habit later does not
	 * change it, and it changes nothing in them.
	 */
	let year = $derived(Number(page.params.year));
	let audit = $derived(
		/^\d{4}$/.test(page.params.year ?? '') ? yearAuditStore.keptFor(year) : undefined,
	);
	let canRerun = $derived(canRunAudit(year, todayIso()));

	function runAgain(): void {
		yearAuditStore.startDraft(year);
		void goto(resolve('/year/[year]/audit', { year: String(year) }));
	}
</script>

<svelte:head>
	<title>{audit ? `${year} kept Year audit` : 'Year audit'} — CosmicWorkOut</title>
</svelte:head>

{#if !audit}
	<div class="page kept-closed">
		<h1 class="kept__title">Year audit</h1>
		<p class="kept__msg">There is no kept Year audit for {page.params.year}.</p>
		<Button onclick={() => goto(resolve('/year'))}>Year home</Button>
	</div>
{:else}
	<div class="page kept">
		<header class="kept__header">
			<p class="kept__eyebrow">
				{year} · Kept {formatShortDate(toLocalIso(new Date(audit.keptAt)))}
			</p>
			<h1 class="kept__title">Year audit</h1>
		</header>

		<section class="kept__section">
			<h2 class="kept__step">Habits</h2>
			<p class="kept__choice">{HABITS_CHOICE_LABEL[audit.habits.choice]}</p>
			{#if audit.habits.items.length > 0}
				<ul class="kept__list">
					{#each audit.habits.items as habit (habit.name)}
						<li>{describeHabit(habit)}</li>
					{/each}
				</ul>
			{:else}
				<p class="kept__none">No habits then.</p>
			{/if}
		</section>

		<section class="kept__section">
			<h2 class="kept__step">Baselines</h2>
			<p class="kept__choice">{BASELINES_CHOICE_LABEL[audit.baselines.choice]}</p>
			{#if audit.baselines.items.length > 0}
				<ul class="kept__list">
					{#each audit.baselines.items as baseline (baseline.name)}
						<li>
							{baseline.name}
							<span class="kept__sub">{baseline.metrics.map(describeMetric).join(' · ')}</span>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="kept__none">No baselines then.</p>
			{/if}
		</section>

		<section class="kept__section">
			<h2 class="kept__step">Workout goal</h2>
			<p class="kept__choice">{GOAL_CHOICE_LABEL[audit.goal.choice]}</p>
			{#if audit.goal.current}
				<ul class="kept__list">
					<li>
						{audit.goal.current.focus}
						<span class="kept__sub">
							{audit.goal.current.target.weight}
							{audit.goal.current.unit} × {audit.goal.current.target.reps} · {audit.goal.current
								.plan}
						</span>
					</li>
				</ul>
			{:else}
				<p class="kept__none">No goal then.</p>
			{/if}
		</section>

		<p class="kept__note">
			This is what you saved. Your habits, baselines, and plans today follow Settings, not this
			page.
		</p>

		<div class="kept__actions">
			{#if canRerun}
				<Button onclick={runAgain}>Run Year audit again</Button>
			{/if}
			<Button
				variant="ghost"
				onclick={() => goto(resolve('/year'))}>Year home</Button
			>
		</div>
	</div>
{/if}

<style>
	.kept__header {
		margin-block-end: var(--space-6);
		padding-block-end: var(--space-2);
		border-block-end: var(--rule) solid var(--color-paper);
	}

	.kept__eyebrow {
		font-size: 0.6875rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--color-text-muted);
		margin-block-end: var(--space-1);
	}

	.kept__title {
		font-family: var(--font-display);
		text-transform: uppercase;
		font-size: 2.5rem;
		font-weight: 900;
		letter-spacing: -0.04em;
		line-height: 0.9;
	}

	.kept__section {
		margin-block-end: var(--space-6);
	}

	.kept__step {
		font-family: var(--font-display);
		text-transform: uppercase;
		font-size: 1.25rem;
		font-weight: 800;
	}

	.kept__choice {
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		color: var(--color-text-muted);
		margin-block: var(--space-1) var(--space-3);
	}

	.kept__list {
		list-style: none;
		padding: 0;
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

	.kept__sub {
		font-size: 0.8125rem;
		font-weight: 400;
		color: var(--color-text-secondary);
	}

	.kept__none,
	.kept__msg,
	.kept__note {
		font-size: 0.9375rem;
		line-height: 1.5;
		color: var(--color-text-secondary);
		max-inline-size: 36ch;
	}

	.kept__note {
		margin-block-end: var(--space-4);
	}

	.kept__actions {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.kept-closed {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-4);
	}
</style>
