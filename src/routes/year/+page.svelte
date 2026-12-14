<script lang="ts">
	import { APP_NAME } from '#lib/app';
	import { todayIso } from '#lib/date';
	import { yearStore } from '#lib/stores/year.svelte';
	import { listWrapYears } from '#lib/year/wrap';
	import { yearAuditStore } from '#lib/stores/yearAudits.svelte';
	import { auditYears, keptAuditFor } from '#lib/year/audit';
	import { formatShortDate, toLocalIso } from '#lib/date';
	import SettingsGroup from '#lib/components/SettingsGroup.svelte';
	import SettingsRow from '#lib/components/SettingsRow.svelte';

	/*
	 * Year home (US-070): the years that have a Year wrap. A past year is listed when it
	 * has a record; the current year only in December. Nothing here is stored.
	 */
	let years = $derived(listWrapYears(yearStore.dates, todayIso()));

	/*
	 * Year audit (US-071): runs for this year at any time (and next year in December). A
	 * year with a kept audit also has a row to read it, even when it can no longer run.
	 */
	let runnable = $derived(auditYears(todayIso()));
	let keptRows = $derived(yearAuditStore.audits);

	function keptOn(iso: string): string {
		return `Kept ${formatShortDate(toLocalIso(new Date(iso)))}`;
	}
</script>

<svelte:head>
	<title>Year — {APP_NAME}</title>
</svelte:head>

<div class="page year-home">
	<header class="year-home__header">
		<p class="year-home__eyebrow">Look back</p>
		<h1 class="year-home__title">Year</h1>
	</header>

	<SettingsGroup title="Year audit">
		{#each runnable as year (year)}
			<SettingsRow
				href="/year/{year}/audit"
				label="{year} Year audit"
				detail={keptAuditFor(keptRows, year) ? 'Run again' : 'Start'}
				onclick={() => yearAuditStore.startDraft(year)}
			/>
		{/each}
		{#each keptRows as audit (audit.year)}
			<SettingsRow
				href="/year/{audit.year}/audit/kept"
				label="{audit.year} kept audit"
				detail={keptOn(audit.keptAt)}
			/>
		{/each}
	</SettingsGroup>

	{#if years.length > 0}
		<SettingsGroup title="Year wrap">
			{#each years as year (year)}
				<SettingsRow
					href="/year/{year}/wrap"
					label={String(year)}
					detail="Year wrap"
				/>
			{/each}
		</SettingsGroup>
	{:else}
		<p class="year-home__empty">
			No year to look back on yet. Year wrap opens for a past year that has logs, and for this year
			in December.
		</p>
	{/if}
</div>

<style>
	.year-home__header {
		margin-block-end: var(--space-6);
		padding-block-end: var(--space-2);
		border-block-end: var(--rule) solid var(--color-paper);
	}

	.year-home__eyebrow {
		font-size: 0.6875rem;
		font-weight: 500;
		text-transform: uppercase;
		letter-spacing: 0.06em;
		color: var(--color-text-muted);
		margin-block-end: var(--space-1);
	}

	.year-home__title {
		font-family: var(--font-display);
		text-transform: uppercase;
		font-size: 2.5rem;
		font-weight: 900;
		letter-spacing: -0.04em;
		line-height: 0.9;
	}

	.year-home__empty {
		font-size: 0.9375rem;
		line-height: 1.5;
		color: var(--color-text-secondary);
		max-inline-size: 36ch;
	}
</style>
