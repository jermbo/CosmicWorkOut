<!-- One Insights chart card: title, optional "Experimental" badge, and ⋯ → Hide (US-043). -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { InsightChartDef } from '#lib/insights/charts';
	import { prefsStore } from '#lib/stores/prefs.svelte';

	let { chart, children }: { chart: InsightChartDef; children: Snippet } = $props();

	let menuOpen = $state(false);
	let menuEl: HTMLDivElement | undefined = $state();
	const titleId = $props.id();

	function hide() {
		menuOpen = false;
		prefsStore.setChartHidden(chart.id, true);
	}

	function onWindowPointer(e: PointerEvent) {
		if (menuOpen && menuEl && !menuEl.contains(e.target as Node)) menuOpen = false;
	}

	function onKey(e: KeyboardEvent) {
		if (menuOpen && e.key === 'Escape') menuOpen = false;
	}
</script>

<svelte:window
	onpointerdown={onWindowPointer}
	onkeydown={onKey}
/>

<section
	class="insight-card"
	data-size={chart.size}
	aria-labelledby={titleId}
>
	<header class="insight-card__head">
		<div class="insight-card__titles">
			<h2
				class="insight-card__title"
				id={titleId}
			>
				{chart.title}
				{#if chart.experimental}
					<span class="insight-card__badge">Experimental</span>
				{/if}
			</h2>
			<p class="insight-card__desc">{chart.desc}</p>
		</div>
		<div
			class="insight-card__menu"
			bind:this={menuEl}
		>
			<button
				class="insight-card__menu-btn"
				aria-label="Options for {chart.title}"
				aria-haspopup="menu"
				aria-expanded={menuOpen}
				onclick={() => (menuOpen = !menuOpen)}>⋯</button
			>
			{#if menuOpen}
				<div
					class="insight-card__popover"
					role="menu"
				>
					<button
						role="menuitem"
						class="insight-card__item"
						onclick={hide}>Hide chart</button
					>
					<p class="insight-card__note">Bring it back in Settings → Insights.</p>
				</div>
			{/if}
		</div>
	</header>
	{@render children()}
</section>

<style>
	/*
	 * Intrinsic sizing: no breakpoints. Each card asks for a basis and grows to
	 * fill its row, so a row never has a hole. `min(100%, …)` lets the basis
	 * shrink on a phone instead of overflowing.
	 */
	.insight-card {
		--card-basis: 20rem;
		flex: 1 1 min(100%, var(--card-basis));
		background: var(--color-ink);
		border: var(--rule) solid var(--color-paper);
		padding: var(--space-4);
		min-inline-size: 0;
	}

	.insight-card[data-size='roomy'] {
		--card-basis: 30rem;
	}

	.insight-card[data-size='full'] {
		--card-basis: 100%;
	}

	.insight-card__head {
		display: flex;
		align-items: flex-start;
		gap: var(--space-2);
		margin-block-end: var(--space-4);
	}

	.insight-card__titles {
		flex: 1;
		min-inline-size: 0;
	}

	.insight-card__title {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		font-family: var(--font-display);
		text-transform: uppercase;
		font-size: 1.125rem;
		font-weight: 900;
		line-height: 1;
		letter-spacing: -0.03em;
		color: var(--color-text-primary);
	}

	.insight-card__badge {
		padding: 1px var(--space-2);
		border-radius: var(--radius-full);
		border: var(--rule) solid var(--color-border-strong);
		font-family: var(--font-mono);
		font-size: 0.625rem;
		font-weight: 800;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		background: var(--field-health);
		border-color: var(--color-ink);
		color: var(--color-ink);
	}

	.insight-card__desc {
		margin-block-start: var(--space-1);
		font-size: 0.75rem;
		color: var(--color-text-muted);
	}

	.insight-card__menu {
		position: relative;
		flex: none;
	}

	.insight-card__menu-btn {
		inline-size: 32px;
		block-size: 32px;
		border-radius: var(--radius-md);
		color: var(--color-text-secondary);
		font-size: 1.25rem;
		line-height: 1;

		&:hover,
		&[aria-expanded='true'] {
			background: var(--color-surface-3);
			color: var(--color-text-primary);
		}
	}

	.insight-card__popover {
		position: absolute;
		inset-inline-end: 0;
		inset-block-start: calc(100% + 4px);
		z-index: 20;
		min-inline-size: 200px;
		padding: var(--space-2);
		background: var(--color-surface-3);
		border: var(--rule) solid var(--color-border-strong);
		border-radius: var(--radius-md);
		box-shadow: var(--shadow-md);
	}

	.insight-card__item {
		display: block;
		inline-size: 100%;
		padding: var(--space-2) var(--space-3);
		border-radius: var(--radius-sm);
		text-align: start;
		font-size: 0.875rem;
		font-weight: 600;
		color: var(--color-text-primary);

		&:hover {
			background: var(--color-surface-2);
		}
	}

	.insight-card__note {
		padding: var(--space-1) var(--space-3) 0;
		font-size: 0.75rem;
		color: var(--color-text-secondary);
	}
</style>
