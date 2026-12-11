<script lang="ts">
	import { formatDuration, formatVolume } from '#lib/format';
	import { sessionStore } from '#lib/stores/session.svelte';
	import { prefsStore } from '#lib/stores/prefs.svelte';
	import { onMount } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { feedback } from '#lib/feedback';
	import { goalPlanStore } from '#lib/stores/goalPlans.svelte';
	import { planGoalReached } from '#lib/goalPlans/goalReached';
	import BottomSheet from './BottomSheet.svelte';
	import CountUp from './CountUp.svelte';
	import Mascot from './Mascot.svelte';
	import { programStore } from '#lib/stores/program.svelte';
	import { formatRecordSet } from '#lib/training/records';

	function handleBackToToday() {
		sessionStore.dismissComplete();
	}

	let session = $derived(sessionStore.completedSession);
	let totalSets = $derived(session?.items.reduce((sum, ex) => sum + ex.sets.length, 0) ?? 0);
	let itemsCompleted = $derived(session?.items.length ?? 0);

	/** The session in which the focus lift is logged at the goal weight × reps (US-068 2). */
	let goalReached = $derived(
		session ? planGoalReached(session, goalPlanStore.planForProgram(session.programId)) : false,
	);

	/** New bests of this session, one line for each exercise (US-053). */
	let newBests = $derived(
		session
			? programStore.personalRecords
					.filter((r) => r.sessionId === session.id)
					.map((r) => ({
						itemId: r.itemId,
						name: programStore.getItemById(r.itemId)?.name ?? 'Exercise',
						set: formatRecordSet(r.set, r.repsOnly, prefsStore.weightUnit),
					}))
			: [],
	);

	const reducedMotion = new MediaQuery('prefers-reduced-motion: reduce');

	/**
	 * A session done and a plan goal reached both bring the star, dancing above the
	 * totals (US-068 1, 2; decision 15, open to change after use). With Mascot motion off
	 * or reduced motion, the check mark shows as before (US-068 4b).
	 */
	const celebrate = prefsStore.mascotMotion && !reducedMotion.current;
	let mascot: ReturnType<typeof Mascot> | undefined = $state();

	onMount(() => {
		feedback('win');
		if (!celebrate) return;
		// After the bars have swept away, the star comes in (a way picked at random) and
		// dances once. The buttons stay
		// usable throughout.
		const t = setTimeout(async () => {
			const ways = ['runIn', 'hopIn', 'dashIn', 'dropIn'] as const;
			await mascot?.play(ways[Math.floor(Math.random() * ways.length)]);
			await mascot?.play('dance');
		}, 750);
		return () => clearTimeout(t);
	});

	/** One bar per domain field, swept across the screen in turn. */
	const BURST = ['train', 'habit', 'base', 'health', 'active'] as const;
</script>

<BottomSheet
	onclose={handleBackToToday}
	maxHeight="100dvh"
	hideHandle
	fixedHeight
>
	<div
		class="session-complete"
		aria-labelledby="complete-title"
		aria-modal="true"
	>
		<div
			class="session-complete__burst"
			aria-hidden="true"
		>
			{#each BURST as field, i (field)}
				<span
					class="session-complete__bar"
					style:--bar="var(--field-{field})"
					style:--i={i}
				></span>
			{/each}
		</div>
		{#if celebrate}
			<div class="session-complete__star">
				<Mascot
					bind:this={mascot}
					scale={5}
					offstage
				/>
			</div>
		{:else}
			<div
				class="session-complete__graphic"
				aria-hidden="true"
			>
				<div class="session-complete__circle">
					<svg
						viewBox="0 0 48 48"
						fill="none"
						stroke="currentColor"
						stroke-width="3.5"
						stroke-linecap="round"
						stroke-linejoin="round"
						aria-hidden="true"
					>
						<polyline points="10 24 20 34 38 14" />
					</svg>
				</div>
			</div>
		{/if}

		<div class="session-complete__text">
			<p
				class="session-complete__eyebrow"
				aria-hidden="true"
			>
				Filed away.
			</p>
			<h2
				class="session-complete__title"
				id="complete-title"
			>
				Session logged.
			</h2>
			<p class="session-complete__subtitle">
				{goalReached ? 'Goal reached. Nice work today.' : 'Nice work today.'}
			</p>
		</div>

		{#if session}
			<div
				class="session-complete__stats"
				role="region"
				aria-label="Session summary"
			>
				<div class="session-complete__stat">
					<span class="session-complete__stat-value"
						><CountUp
							value={totalSets}
							delay={500}
						/></span
					>
					<span class="session-complete__stat-label">sets</span>
				</div>
				<div
					class="session-complete__stat-sep"
					aria-hidden="true"
				></div>
				<div class="session-complete__stat">
					<span class="session-complete__stat-value"
						>{formatDuration(session.durationSeconds ?? 0, true)}</span
					>
					<span class="session-complete__stat-label">duration</span>
				</div>
				<div
					class="session-complete__stat-sep"
					aria-hidden="true"
				></div>
				<div class="session-complete__stat">
					<span class="session-complete__stat-value"
						><CountUp
							value={itemsCompleted}
							delay={600}
						/></span
					>
					<span class="session-complete__stat-label">exercises</span>
				</div>
				{#if session.totalVolume > 0}
					<div
						class="session-complete__stat-sep"
						aria-hidden="true"
					></div>
					<div class="session-complete__stat">
						<span class="session-complete__stat-value">{formatVolume(session.totalVolume)}</span>
						<span class="session-complete__stat-label">{prefsStore.weightUnit}</span>
					</div>
				{/if}
			</div>
		{/if}

		{#if newBests.length > 0}
			<section
				class="session-complete__bests"
				aria-labelledby="bests-title"
			>
				<h3
					class="session-complete__bests-title"
					id="bests-title"
				>
					New bests
				</h3>
				<ul class="session-complete__bests-list">
					{#each newBests as best (best.itemId)}
						<li>{best.name} — {best.set}</li>
					{/each}
				</ul>
			</section>
		{/if}

		<div class="session-complete__actions">
			<button
				class="session-complete__btn session-complete__btn--primary"
				onclick={handleBackToToday}
			>
				Back to today
			</button>
		</div>
	</div>
</BottomSheet>

<style>
	@keyframes circle-pop {
		0% {
			transform: scale(0);
			opacity: 0;
		}
		60% {
			transform: scale(1.12);
			opacity: 1;
		}
		100% {
			transform: scale(1);
			opacity: 1;
		}
	}

	@keyframes stat-in {
		from {
			opacity: 0;
			transform: translateY(10px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}

	/*
	 * The win: five domain-colored bars slam across the screen one after another,
	 * then pull away to reveal the stamp and the tally.
	 */
	.session-complete__burst {
		position: absolute;
		inset: 0;
		display: grid;
		grid-template-rows: repeat(5, 1fr);
		pointer-events: none;
		z-index: 2;
	}

	.session-complete__bar {
		background: var(--bar);
		border-block-end: var(--rule) solid var(--color-ink);
		transform-origin: left;
		transform: scaleX(0);
		animation: bar-sweep 900ms cubic-bezier(0.7, 0, 0.2, 1) both;
		animation-delay: calc(var(--i) * 50ms);
	}

	@keyframes bar-sweep {
		0% {
			transform: scaleX(0);
			transform-origin: left;
		}
		45% {
			transform: scaleX(1);
			transform-origin: left;
		}
		55% {
			transform: scaleX(1);
			transform-origin: right;
		}
		100% {
			transform: scaleX(0);
			transform-origin: right;
		}
	}

	.session-complete {
		position: relative;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		block-size: 100%;
		gap: var(--space-6);
		padding-inline: var(--space-8);
	}

	/*
	 * The star comes in from the left edge of the sheet or from above, by whole star pixels (decision 13);
	 * the clip spans the sheet's full width, and its jumps go up past it.
	 */
	.session-complete__star {
		display: flex;
		justify-content: center;
		align-self: stretch;
		margin-inline: calc(var(--space-8) * -1);
		overflow-x: clip;
		overflow-y: visible;
	}

	.session-complete__graphic {
		animation: circle-pop 420ms cubic-bezier(0.2, 0.9, 0.3, 1.3) 650ms both;
	}

	.session-complete__circle {
		display: flex;
		align-items: center;
		justify-content: center;
		inline-size: 96px;
		block-size: 96px;
		background: var(--color-accent);
		border: var(--rule) solid var(--color-ink);
		box-shadow: var(--shadow-hard);
		transform: rotate(-4deg);

		svg {
			inline-size: 48px;
			block-size: 48px;
			color: var(--color-accent-ink);
		}
	}

	.session-complete__text {
		text-align: center;
		animation: stat-in var(--duration-normal) var(--ease-out) 750ms both;
	}

	.session-complete__eyebrow {
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.1em;
		color: var(--color-text-secondary);
		margin-block-end: var(--space-1);
	}

	.session-complete__title {
		font-family: var(--font-display);
		text-transform: uppercase;
		font-size: 2rem;
		font-weight: 700;
		letter-spacing: -0.02em;
		line-height: 1.1;
	}

	.session-complete__subtitle {
		margin-block-start: var(--space-1);
		font-size: 1rem;
		color: var(--color-text-secondary);
	}

	.session-complete__stats {
		display: flex;
		align-items: center;
		background: var(--color-ink);
		border: var(--rule) solid var(--color-paper);
		border-radius: var(--r-xl);
		padding-block: var(--space-4);
		inline-size: 100%;
		animation: stat-in var(--duration-normal) var(--ease-out) 850ms both;
	}

	.session-complete__stat {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 2px;
	}

	.session-complete__stat-sep {
		inline-size: 1px;
		block-size: 32px;
		background: var(--color-border);
		flex-shrink: 0;
	}

	.session-complete__stat-value {
		font-family: var(--font-display);
		text-transform: uppercase;
		font-size: 1.5rem;
		font-weight: 700;
		color: var(--color-accent-text);
		line-height: 1;
	}

	.session-complete__stat-label {
		font-size: 0.6875rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--color-text-secondary);
	}

	.session-complete__bests {
		inline-size: min(100%, 360px);
		margin-inline: auto;
		margin-block-end: var(--space-4);
		padding: var(--space-3);
		border: var(--rule) solid var(--field-train);
	}

	.session-complete__bests-title {
		margin-block-end: var(--space-2);
		font-family: var(--font-display);
		font-size: 0.875rem;
		font-weight: 900;
		text-transform: uppercase;
	}

	.session-complete__bests-list {
		list-style: none;
		margin: 0;
		padding: 0;
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		line-height: 1.6;
	}

	.session-complete__actions {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		inline-size: 100%;
		max-inline-size: 300px;
		animation: stat-in var(--duration-normal) var(--ease-out) 950ms both;
	}

	.session-complete__btn {
		display: flex;
		align-items: center;
		justify-content: center;
		inline-size: 100%;
		padding-block: var(--space-4);
		border-radius: var(--radius-full);
		font-family: var(--font-display);
		text-transform: uppercase;
		font-size: 1rem;
		font-weight: 700;
		min-block-size: 56px;
		transition: transform var(--duration-fast) var(--ease-out);
	}

	.session-complete__btn--primary {
		background: var(--color-accent);
		color: var(--color-accent-ink);
		border: var(--rule) solid var(--color-ink);
		box-shadow: var(--shadow-hard-sm);
		font-family: var(--font-display);
		font-weight: 800;
		text-transform: uppercase;
		transition:
			transform var(--duration-press) linear,
			box-shadow var(--duration-press) linear;
	}
</style>
