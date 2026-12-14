<!-- The Records card on Insights (US-053): bests set in the selected range, newest first. -->
<script lang="ts">
	import { programStore } from '#lib/stores/program.svelte';
	import { prefsStore } from '#lib/stores/prefs.svelte';
	import { formatShortDate } from '#lib/date';
	import { formatRecordSet } from '#lib/training/records';

	let { dates }: { dates: string[] } = $props();

	let lines = $derived.by(() => {
		const inRange = new Set(dates);
		return programStore.personalRecords
			.filter((r) => inRange.has(r.date))
			.reverse()
			.map((r) => ({
				key: `${r.sessionId}-${r.itemId}`,
				date: formatShortDate(r.date),
				name: programStore.getItemById(r.itemId)?.name ?? 'Exercise',
				set: formatRecordSet(r.set, r.repsOnly, prefsStore.weightUnit),
				was: formatRecordSet(r.was, r.repsOnly, prefsStore.weightUnit),
			}));
	});
</script>

{#if lines.length === 0}
	<p class="records__empty">No new bests in this range yet.</p>
{:else}
	<ul class="records">
		{#each lines as line (line.key)}
			<li class="records__line">
				<span class="records__date">{line.date}</span>
				<span class="records__name">{line.name}</span>
				<span class="records__set">
					{line.set} <span class="records__was">(was {line.was})</span>
				</span>
			</li>
		{/each}
	</ul>
{/if}

<style>
	.records {
		list-style: none;
		margin: 0;
		padding: 0;
		max-block-size: 320px;
		overflow-y: auto;
	}

	.records__line {
		display: grid;
		grid-template-columns: auto 1fr;
		column-gap: var(--space-3);
		padding-block: var(--space-2);
		border-block-end: var(--rule-thin) solid var(--color-border);
		font-size: 0.875rem;
	}

	.records__date {
		grid-row: span 2;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--color-text-muted);
	}

	.records__name {
		font-weight: 700;
	}

	.records__set {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
	}

	.records__was {
		color: var(--color-text-muted);
	}

	.records__empty {
		font-size: 0.875rem;
		color: var(--color-text-muted);
	}
</style>
