<!--
	The rest timer (US-075). While you rest it covers the whole workout area, from the
	session header to the bottom: what comes next, the Mascot working out on a floor line,
	a huge countdown with a bar that drains, and large +15 s and Skip buttons.
	Counts from a stored end time, so it is right after a lock or a reload. At zero it
	buzzes once and reads "Go" for 5 s.
-->
<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { feedback } from '#lib/feedback';
	import { prefsStore } from '#lib/stores/prefs.svelte';
	import { REST_MOVES, WORKOUT_MOVES } from '#lib/mascot/sprite';
	import Mascot from './Mascot.svelte';

	type Props = {
		/** ISO time at which the rest ends. */
		endsAt: string;
		/** The full length of this rest, with any +15 s, for the bar. */
		totalSeconds?: number;
		/** What comes after the rest, such as "DB Floor Press · Set 1". */
		nextUp?: string | null;
		onAdd: () => void;
		onSkip: () => void;
		/** Called when "Go" has shown for its 5 seconds, or the timer ended long ago. */
		onDone: () => void;
	};

	let { endsAt, totalSeconds, nextUp = null, onAdd, onSkip, onDone }: Props = $props();

	const GO_MS = 5000;

	let now = $state(Date.now());
	let interval: ReturnType<typeof setInterval>;
	/** The end time that has already buzzed, so a re-render never buzzes twice. */
	let buzzedFor: string | null = null;

	let mascot: ReturnType<typeof Mascot> | undefined = $state();
	const reducedMotion = new MediaQuery('prefers-reduced-motion: reduce');
	let alive = true;

	let end = $derived(Date.parse(endsAt));
	let left = $derived(Math.max(0, Math.ceil((end - now) / 1000)));
	let going = $derived(left === 0);
	let label = $derived(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);
	/** Share of the rest still to go, 1 → 0. */
	let remaining = $derived(
		totalSeconds && totalSeconds > 0 ? Math.min(1, (end - now) / (totalSeconds * 1000)) : 1,
	);

	/**
	 * The star works out while you rest: a workout, then a break (the water bottle or the
	 * towel, in turn), then the next workout, round and round from a random start. Still
	 * under Mascot motion off or reduced motion.
	 */
	async function workOut() {
		if (!prefsStore.mascotMotion || reducedMotion.current) return;
		let i = Math.floor(Math.random() * WORKOUT_MOVES.length);
		while (alive && !going) {
			await mascot?.play(WORKOUT_MOVES[i % WORKOUT_MOVES.length]);
			if (!alive || going) return;
			await mascot?.play(REST_MOVES[i % REST_MOVES.length]);
			i++;
		}
	}

	onMount(() => {
		// A timer that ended while the app was closed has nothing to say: no buzz, no "Go".
		if (Date.now() >= Date.parse(endsAt)) buzzedFor = endsAt;
		interval = setInterval(() => (now = Date.now()), 250);
		void workOut();
	});

	onDestroy(() => {
		alive = false;
		clearInterval(interval);
	});

	$effect(() => {
		if (!going) return;
		if (buzzedFor !== endsAt) {
			buzzedFor = endsAt;
			feedback('success');
			if (prefsStore.mascotMotion) void mascot?.play('hop');
		}
		if (now - end >= GO_MS) onDone();
	});
</script>

<section
	class="rest"
	class:rest--go={going}
	aria-label="Rest timer"
>
	<header class="rest__top">
		<p class="rest__eyebrow">{going ? 'Up next' : 'Rest'}</p>
		{#if nextUp}
			<p class="rest__next">{going ? nextUp : `Next · ${nextUp}`}</p>
		{/if}
	</header>

	<div
		class="rest__stage"
		aria-hidden="true"
	>
		<Mascot
			bind:this={mascot}
			scale={8}
		/>
		<span class="rest__floor"></span>
	</div>

	<div class="rest__clock">
		{#if going}
			<p
				class="rest__go"
				role="status"
			>
				Go
			</p>
		{:else}
			<span
				class="rest__time"
				role="timer"
				aria-label="{label} left">{label}</span
			>
			<div
				class="rest__bar"
				aria-hidden="true"
			>
				<span
					class="rest__fill"
					style:transform="scaleX({Math.max(0, remaining)})"
				></span>
			</div>
		{/if}
	</div>

	<div class="rest__actions">
		{#if !going}
			<button
				type="button"
				class="rest__btn"
				onclick={onAdd}>+15 s</button
			>
			<button
				type="button"
				class="rest__btn rest__btn--skip"
				onclick={onSkip}>Skip</button
			>
		{/if}
	</div>
</section>

<style>
	/*
	 * Covers the list and the footer: a Training-blue field, ink on top. Four bands —
	 * what's next, the star, the clock, the buttons — with fixed room between them, so
	 * the screen reads the same at every density.
	 */
	.rest {
		position: absolute;
		inset: 0;
		z-index: 5;
		display: grid;
		grid-template-rows: auto minmax(0, 1fr) auto auto;
		row-gap: 28px;
		padding: 28px 24px calc(var(--safe-bottom) + 24px);
		background: var(--field-train);
		color: var(--color-ink);
		overflow: hidden;
		animation: rest-in 280ms var(--ease-out);

		> * {
			inline-size: min(100%, var(--max-width));
			margin-inline: auto;
		}
	}

	@keyframes rest-in {
		from {
			opacity: 0;
			transform: translateY(24px);
		}
	}

	.rest__top {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.rest__eyebrow {
		font-family: var(--font-display);
		font-size: 1.75rem;
		font-weight: 900;
		line-height: 1;
		text-transform: uppercase;
		letter-spacing: -0.03em;
	}

	.rest__next {
		font-family: var(--font-mono);
		font-size: 0.875rem;
		font-weight: 700;
		line-height: 1.4;
		text-transform: uppercase;
	}

	/* The star stands on a floor line, centred in the room that is left. */
	.rest__stage {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-block-size: 0;
	}

	.rest__floor {
		display: block;
		inline-size: 100%;
		block-size: 4px;
		background: var(--color-ink);
	}

	.rest__clock {
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.rest__time {
		font-family: var(--font-mono);
		font-size: clamp(5.5rem, 30vw, 10rem);
		font-weight: 700;
		line-height: 0.85;
		font-variant-numeric: tabular-nums;
		letter-spacing: -0.06em;
	}

	.rest__bar {
		block-size: 16px;
		border: var(--rule) solid var(--color-ink);
		overflow: hidden;
	}

	.rest__fill {
		display: block;
		block-size: 100%;
		background: var(--color-ink);
		transform-origin: left center;
		transition: transform 250ms linear;
	}

	.rest__actions {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 16px;
		min-block-size: 72px;
		/* Room for the Skip button's hard shadow. */
		padding-inline-end: var(--press-offset);
		padding-block-end: var(--press-offset);
	}

	.rest__btn {
		min-block-size: 72px;
		border: var(--rule) solid var(--color-ink);
		background: transparent;
		color: var(--color-ink);
		font-family: var(--font-display);
		font-size: 1.25rem;
		font-weight: 900;
		text-transform: uppercase;

		&:active {
			background: var(--color-ink);
			color: var(--field-train);
		}
	}

	.rest__btn--skip {
		background: var(--color-ink);
		color: var(--color-paper);
		box-shadow: var(--press-offset) var(--press-offset) 0 var(--color-paper);

		&:active {
			background: transparent;
			color: var(--color-ink);
			box-shadow: none;
		}
	}

	/* At zero: a flash, then GO, huge, where the clock was, for five seconds. */
	.rest--go {
		animation: rest-go 420ms var(--ease-out);
	}

	@keyframes rest-go {
		0% {
			background: var(--color-paper);
		}
	}

	.rest__go {
		font-family: var(--font-display);
		font-size: clamp(6rem, 36vw, 12rem);
		font-weight: 900;
		line-height: 0.85;
		text-transform: uppercase;
		letter-spacing: -0.06em;
	}

	@media (prefers-reduced-motion: reduce) {
		.rest,
		.rest--go {
			animation: none;
		}

		.rest__fill {
			transition: none;
		}
	}
</style>
