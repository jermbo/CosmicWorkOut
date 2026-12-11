<!--
	The backup reminder (US-080). Shows on the Overview when this device has new records
	and has not backed up for the chosen gap. Reads the record dates once on mount, so a
	backup made elsewhere hides it the next time the Overview opens.
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { addDays, todayIso } from '#lib/date';
	import { recordDateSpan } from '#lib/db/database';
	import { prefsStore } from '#lib/stores/prefs.svelte';
	import {
		SNOOZE_DAYS,
		lastBackupDate,
		lastBackupLabel,
		reminderSnoozedUntil,
		shouldShowBackupReminder,
		snoozeReminder,
	} from '#lib/backupReminder';
	import Button from './Button.svelte';

	let span = $state<{ first: string | null; newest: string | null } | null>(null);
	let snoozedUntil = $state(reminderSnoozedUntil());
	const today = todayIso();
	const lastBackup = lastBackupDate();

	onMount(async () => {
		try {
			span = await recordDateSpan();
		} catch (e) {
			console.error('[backup-reminder] could not read record dates', e);
		}
	});

	let show = $derived(
		span !== null &&
			shouldShowBackupReminder({
				lastBackup,
				firstRecord: span.first,
				newestRecord: span.newest,
				snoozedUntil,
				gapDays: prefsStore.backupReminderDays,
				today,
			}),
	);

	const line = lastBackupLabel(lastBackup, today);

	/** Hidden for 7 days: through today and the next six. */
	function later() {
		const until = addDays(today, SNOOZE_DAYS - 1);
		snoozeReminder(until);
		snoozedUntil = until;
	}
</script>

{#if show}
	<section
		class="backup-card"
		aria-labelledby="backup-card-title"
	>
		<h2
			class="backup-card__title"
			id="backup-card-title"
		>
			Back up your records
		</h2>
		<p class="backup-card__text">Your records are only on this phone. {line}.</p>
		<div class="backup-card__actions">
			<Button
				variant="ghost"
				grow
				onclick={later}
			>
				Later
			</Button>
			<Button
				grow
				bold
				onclick={() => goto(resolve('/settings/data'))}
			>
				Back up now
			</Button>
		</div>
	</section>
{/if}

<style>
	.backup-card {
		margin-block-end: var(--space-4);
		padding: var(--space-3);
		border: var(--rule) solid var(--color-paper);
		background: var(--color-ink);
	}

	.backup-card__title {
		font-family: var(--font-display);
		text-transform: uppercase;
		font-size: 1rem;
		font-weight: 900;
		letter-spacing: -0.03em;
		line-height: 1.1;
	}

	.backup-card__text {
		margin-block: var(--space-2) var(--space-3);
		font-size: 0.875rem;
		line-height: 1.5;
		color: var(--color-text-secondary);
	}

	.backup-card__actions {
		display: flex;
		gap: var(--space-2);
	}
</style>
