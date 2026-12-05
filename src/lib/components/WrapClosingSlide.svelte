<!--
	Last slide of Year wrap: the star runs in and plays wrapFinale (year's-end pop),
	with a ring of field-colour sparks around it. Inspired by session-complete, but
	not the same dance or the sweeping bars.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { MediaQuery } from 'svelte/reactivity';
	import { prefsStore } from '#lib/stores/prefs.svelte';
	import { feedback } from '#lib/feedback';
	import { ENTRANCES } from '#lib/mascot/sprite';
	import Mascot from './Mascot.svelte';

	let { line }: { line: string } = $props();

	const reducedMotion = new MediaQuery('prefers-reduced-motion: reduce');
	const celebrate = $derived(prefsStore.mascotMotion && !reducedMotion.current);

	let mascot: ReturnType<typeof Mascot> | undefined = $state();

	/** Field colours as floating sparks — year mix, not the session bar sweep. */
	const SPARKS = ['train', 'habit', 'base', 'health', 'active'] as const;

	onMount(() => {
		feedback('win');
		if (!celebrate) return;
		const t = setTimeout(async () => {
			const way = ENTRANCES[Math.floor(Math.random() * ENTRANCES.length)];
			await mascot?.play(way);
			await mascot?.play('wrapFinale');
		}, 280);
		return () => clearTimeout(t);
	});
</script>

<div class="wrap-finale">
	{#if celebrate}
		<div
			class="wrap-finale__sparks"
			aria-hidden="true"
		>
			{#each SPARKS as field, i (field)}
				<span
					class="wrap-finale__spark"
					style:--spark="var(--field-{field})"
					style:--i={i}
				></span>
			{/each}
		</div>
		<div class="wrap-finale__star">
			<Mascot
				bind:this={mascot}
				scale={7}
				offstage
			/>
		</div>
	{:else}
		<div class="wrap-finale__star">
			<Mascot
				scale={6}
				idle
			/>
		</div>
	{/if}
	<p class="wrap-finale__line">{line}</p>
</div>

<style>
	.wrap-finale {
		position: relative;
		display: flex;
		flex: 1;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--space-5);
		min-block-size: 0;
		text-align: center;
	}

	.wrap-finale__star {
		position: relative;
		z-index: 1;
		display: flex;
		justify-content: center;
		min-block-size: calc(15 * 7px);
	}

	.wrap-finale__line {
		position: relative;
		z-index: 1;
		font-family: var(--font-display);
		font-size: clamp(1.125rem, 4.5vw, 1.5rem);
		font-weight: 800;
		line-height: 1.25;
		color: var(--color-text-primary);
		max-inline-size: 22ch;
	}

	.wrap-finale__sparks {
		position: absolute;
		inset: 10% 8%;
		pointer-events: none;
	}

	.wrap-finale__spark {
		position: absolute;
		inline-size: 10px;
		block-size: 10px;
		background: var(--spark);
		box-shadow: 2px 2px 0 color-mix(in oklch, var(--spark) 55%, black);
		animation: wrap-spark 1.6s ease-in-out infinite;
		animation-delay: calc(var(--i) * 0.18s);

		&:nth-child(1) {
			inset-block-start: 8%;
			inset-inline-start: 12%;
		}
		&:nth-child(2) {
			inset-block-start: 18%;
			inset-inline-end: 14%;
			inline-size: 8px;
			block-size: 8px;
		}
		&:nth-child(3) {
			inset-block-end: 28%;
			inset-inline-start: 18%;
			inline-size: 12px;
			block-size: 12px;
		}
		&:nth-child(4) {
			inset-block-end: 22%;
			inset-inline-end: 10%;
		}
		&:nth-child(5) {
			inset-block-start: 42%;
			inset-inline-start: 48%;
			inline-size: 7px;
			block-size: 7px;
		}
	}

	@keyframes wrap-spark {
		0%,
		100% {
			opacity: 0.35;
			transform: translateY(0) scale(0.85);
		}
		50% {
			opacity: 1;
			transform: translateY(-10px) scale(1.15);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.wrap-finale__spark {
			animation: none;
			opacity: 0.7;
		}
	}
</style>
