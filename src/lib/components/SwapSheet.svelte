<!--
	Swap an exercise for a similar one during a session (US-077). Lists the same body part
	and kind of lift, easiest first; Show all opens the whole library with search.
-->
<script lang="ts">
	import type { Item } from '#lib/db/types';
	import { programStore } from '#lib/stores/program.svelte';
	import { similarItems } from '#lib/training/swap';
	import BottomSheet from './BottomSheet.svelte';
	import SheetBody from './SheetBody.svelte';
	import SheetHeader from './SheetHeader.svelte';

	type Props = {
		item: Item;
		/** Exercises already in the session; they cannot come in twice. */
		inSession: ReadonlySet<string>;
		onPick: (item: Item) => void;
		onClose: () => void;
	};

	let { item, inSession, onPick, onClose }: Props = $props();

	let showAll = $state(false);
	let query = $state('');

	let similar = $derived(similarItems(item, programStore.items, inSession));

	let all = $derived.by(() => {
		const q = query.trim().toLowerCase();
		return programStore.items
			.filter(
				(other) =>
					other.id !== item.id &&
					!inSession.has(other.id) &&
					other.disciplineId === item.disciplineId &&
					other.metric === item.metric &&
					(!q ||
						other.name.toLowerCase().includes(q) ||
						(other.muscles ?? '').toLowerCase().includes(q) ||
						(other.cat ?? '').toLowerCase().includes(q)),
			)
			.sort((a, b) => a.name.localeCompare(b.name));
	});

	let rows = $derived(showAll ? all : similar);
</script>

<BottomSheet
	onclose={onClose}
	maxHeight="92dvh"
>
	<SheetBody>
		<SheetHeader
			title="Swap {item.name}"
			{onClose}
		/>

		{#if showAll}
			<input
				class="swap__search"
				type="search"
				placeholder="Search exercises"
				aria-label="Search exercises"
				bind:value={query}
			/>
		{:else}
			<p class="swap__lead">Same body part and kind of lift, easiest first.</p>
		{/if}

		<ul class="swap__list">
			{#each rows as row (row.id)}
				<li>
					<button
						type="button"
						class="swap__row"
						onclick={() => onPick(row)}
					>
						<span class="swap__name">{row.name}</span>
						<span class="swap__meta">
							{[row.difficulty, ...(row.equipment ?? [])].filter(Boolean).join(' · ')}
						</span>
					</button>
				</li>
			{:else}
				<li class="swap__empty">No match. Try Show all.</li>
			{/each}
		</ul>

		{#if !showAll}
			<button
				type="button"
				class="swap__all"
				onclick={() => (showAll = true)}
			>
				Show all
			</button>
		{/if}
	</SheetBody>
</BottomSheet>

<style>
	.swap__lead {
		margin-block-end: var(--space-3);
		font-size: 0.8125rem;
		color: var(--color-text-secondary);
	}

	.swap__search {
		margin-block-end: var(--space-3);
		padding: var(--space-3);
		border: var(--rule-thin) solid var(--color-border);
		background: transparent;
		color: var(--color-text-primary);
		font-size: 1rem;
	}

	.swap__list {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.swap__row {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 2px;
		inline-size: 100%;
		padding-block: var(--space-3);
		border-block-end: var(--rule-thin) solid var(--color-border);
		text-align: start;
		color: var(--color-text-primary);

		&:active {
			background: var(--color-paper);
			color: var(--color-ink);
		}
	}

	.swap__name {
		font-weight: 700;
	}

	.swap__meta {
		font-size: 0.75rem;
		text-transform: capitalize;
		color: var(--color-text-muted);
	}

	.swap__empty {
		padding-block: var(--space-3);
		font-size: 0.875rem;
		color: var(--color-text-muted);
	}

	.swap__all {
		margin-block: var(--space-3);
		min-block-size: 44px;
		border: var(--rule) solid var(--color-paper);
		font-family: var(--font-display);
		font-size: 0.875rem;
		font-weight: 800;
		text-transform: uppercase;
		color: var(--color-text-primary);
	}
</style>
