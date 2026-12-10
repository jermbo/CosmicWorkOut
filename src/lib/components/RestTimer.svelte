<!--
	The rest timer in the session footer (US-075). Counts down from a stored end time, so
	it is right after a lock or a reload. At zero it buzzes once and reads "Go" for 5 s.
-->
<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { feedback } from '#lib/feedback';

	type Props = {
		/** ISO time at which the rest ends. */
		endsAt: string;
		onAdd: () => void;
		onSkip: () => void;
		/** Called when "Go" has shown for its 5 seconds, or the timer ended long ago. */
		onDone: () => void;
	};

	let { endsAt, onAdd, onSkip, onDone }: Props = $props();

	const GO_MS = 5000;

	let now = $state(Date.now());
	let interval: ReturnType<typeof setInterval>;
	/** The end time that has already buzzed, so a re-render never buzzes twice. */
	let buzzedFor: string | null = null;

	onMount(() => {
		// A timer that ended while the app was closed has nothing to say: no buzz, no "Go".
		if (Date.now() >= Date.parse(endsAt)) buzzedFor = endsAt;
		interval = setInterval(() => (now = Date.now()), 250);
	});

	onDestroy(() => clearInterval(interval));

	let end = $derived(Date.parse(endsAt));
	let left = $derived(Math.max(0, Math.ceil((end - now) / 1000)));
	let going = $derived(left === 0);
	let label = $derived(`${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`);

	$effect(() => {
		if (!going) return;
		if (buzzedFor !== endsAt) {
			buzzedFor = endsAt;
			feedback('success');
		}
		if (now - end >= GO_MS) onDone();
	});
</script>

<div
	class="rest-timer"
	class:rest-timer--go={going}
	role="timer"
	aria-live="off"
>
	{#if going}
		<span class="rest-timer__go">Go</span>
	{:else}
		<span class="rest-timer__label">Rest</span>
		<span
			class="rest-timer__time"
			aria-label="Rest, {label} left">{label}</span
		>
		<button
			class="rest-timer__btn"
			onclick={onAdd}>+15 s</button
		>
		<button
			class="rest-timer__btn"
			onclick={onSkip}>Skip</button
		>
	{/if}
</div>

<style>
	.rest-timer {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-block-size: 44px;
		margin-block-end: var(--space-3);
		padding-inline: var(--space-3);
		border: var(--rule) solid var(--field-train);
		color: var(--color-text-primary);
	}

	.rest-timer--go {
		justify-content: center;
		background: var(--field-train);
		color: var(--color-ink);
	}

	.rest-timer__label {
		font-size: 0.6875rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--color-text-muted);
	}

	.rest-timer__time {
		flex: 1;
		font-family: var(--font-mono);
		font-size: 1.25rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.rest-timer__go {
		font-family: var(--font-display);
		font-size: 1.25rem;
		font-weight: 900;
		text-transform: uppercase;
	}

	.rest-timer__btn {
		min-block-size: 36px;
		padding-inline: var(--space-3);
		border: var(--rule-thin) solid var(--color-paper);
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		color: var(--color-text-primary);

		&:active {
			background: var(--color-paper);
			color: var(--color-ink);
		}
	}
</style>
