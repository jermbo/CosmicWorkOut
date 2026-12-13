<script lang="ts">
	import { APP_NAME } from '#lib/app';
	import {
		clearCustomExercises,
		clearCustomPrograms,
		clearWorkoutSessions,
		clearActivityLog,
		clearHabitsData,
		clearHealthData,
		clearGoalPlansData,
		clearBaselinesData,
		clearYearAudits,
		clearEverything,
		loadDebugSeedData,
	} from '#lib/db/database';
	import {
		downloadBackup,
		parseBackup,
		importBackup,
		assertBackupSize,
		BackupValidationError,
	} from '#lib/db/backup';
	import { onMount } from 'svelte';
	import { sessionStore } from '#lib/stores/session.svelte';
	import { programStore } from '#lib/stores/program.svelte';
	import { prefsStore } from '#lib/stores/prefs.svelte';
	import { toastStore } from '#lib/stores/toast.svelte';
	import { STORAGE_KEYS } from '#lib/storageKeys';
	import ConfirmDialog from '#lib/components/ConfirmDialog.svelte';
	import SettingsSubHeader from '#lib/components/SettingsSubHeader.svelte';
	import SettingsGroup from '#lib/components/SettingsGroup.svelte';
	import SettingsActionRow from '#lib/components/SettingsActionRow.svelte';
	import SettingsRow from '#lib/components/SettingsRow.svelte';
	import { lastQrBackupDate } from '#lib/qrBackup/sendPrefs';
	import { restoreWarnings } from '#lib/db/backupPayload';
	import { requestPersistentStorage } from '#lib/db/persistence';
	import { formatShortDate, todayIso } from '#lib/date';
	import {
		REMINDER_GAPS,
		lastBackupDate,
		lastBackupLabel,
		saveLastFileBackupDate,
		type ReminderGap,
	} from '#lib/backupReminder';
	import SegmentedControl from '#lib/components/SegmentedControl.svelte';

	type ClearAction =
		| 'exercises'
		| 'programs'
		| 'workoutSessions'
		| 'activityLog'
		| 'habits'
		| 'health'
		| 'goalPlans'
		| 'baselines'
		| 'yearAudits'
		| 'everything';

	const clearFns: Record<ClearAction, () => Promise<void>> = {
		exercises: clearCustomExercises,
		programs: clearCustomPrograms,
		workoutSessions: clearWorkoutSessions,
		activityLog: clearActivityLog,
		habits: clearHabitsData,
		health: clearHealthData,
		goalPlans: clearGoalPlansData,
		baselines: clearBaselinesData,
		yearAudits: clearYearAudits,
		everything: clearEverything,
	};

	let activeDialog = $state<ClearAction | null>(null);
	let showSeedConfirm = $state(false);
	let clearError = $state<string | null>(null);
	let clearingData = $state(false);
	let seedingData = $state(false);

	let itemsInUse = $derived(programStore.customItemsInUse());

	/** Seeded data writes regardless, but each tracker's UI is hidden while its toggle is off. */
	let trackersOffForSeed = $derived(
		[
			{ label: 'Workout', on: prefsStore.practiceEnabled },
			{ label: 'Activity log', on: prefsStore.activityLogEnabled },
			{ label: 'Habits', on: prefsStore.habitsEnabled },
			{ label: 'Health metrics', on: prefsStore.healthMetricsEnabled },
			{ label: 'Baselines', on: prefsStore.baselinesEnabled },
		]
			.filter((t) => !t.on)
			.map((t) => t.label),
	);

	const lastQrSent = lastQrBackupDate();
	/** File export or QR send, whichever is later (US-080). A restore does not change it. */
	let lastBackup = $state(lastBackupDate());
	let lastBackupLine = $derived(lastBackupLabel(lastBackup, todayIso()));
	const GAP_OPTIONS = REMINDER_GAPS.map((d) => ({ value: String(d), label: `${d} days` }));

	// Receive by QR reloads into this page after writing; say it worked (US-058).
	onMount(() => {
		if (sessionStorage.getItem(STORAGE_KEYS.qrReceived)) {
			sessionStorage.removeItem(STORAGE_KEYS.qrReceived);
			toastStore.show('Backup received.');
		}
	});

	let exporting = $state(false);
	let fileInput = $state<HTMLInputElement>();
	/** Raw file text — parse at confirm time so restore never touches a reactive tree. */
	let pendingBackupText = $state.raw<string | null>(null);
	let pendingExportedAt = $state.raw<string | null>(null);
	/** What the backup can't restore — shown in the confirm so nothing goes missing silently. */
	let pendingWarnings = $state.raw<string[]>([]);
	let restoring = $state(false);
	let restoreError = $state<string | null>(null);

	async function handleExport() {
		if (exporting) return;
		exporting = true;
		void requestPersistentStorage();
		try {
			const { method } = await downloadBackup();
			if (method !== 'cancelled') {
				saveLastFileBackupDate(new Date().toISOString());
				lastBackup = lastBackupDate();
			}
			if (method === 'share') toastStore.show('Backup shared.', 'info');
			else if (method === 'download') toastStore.show('Backup downloaded.', 'info');
			// cancelled: user closed the share sheet — no toast
		} catch (err) {
			console.error('[backup-export] failed', err);
			toastStore.error('Could not create the backup. Please try again.');
		} finally {
			exporting = false;
		}
	}

	function openFilePicker() {
		restoreError = null;
		void requestPersistentStorage();
		fileInput?.click();
	}

	async function handleFileSelected(event: Event) {
		const input = event.target as HTMLInputElement;
		const file = input.files?.[0];
		input.value = ''; // allow re-selecting the same file later
		if (!file) return;

		try {
			assertBackupSize(file.size);
			const text = await file.text();
			const parsed = parseBackup(text);
			pendingBackupText = text;
			pendingExportedAt = parsed.exportedAt;
			pendingWarnings = restoreWarnings(parsed);
		} catch (err) {
			pendingBackupText = null;
			pendingExportedAt = null;
			if (err instanceof BackupValidationError) {
				toastStore.error(err.message);
			} else {
				toastStore.error('Could not read that file.');
			}
		}
	}

	async function handleRestoreConfirm() {
		if (!pendingBackupText || restoring) return;
		restoring = true;
		restoreError = null;
		try {
			await importBackup(parseBackup(pendingBackupText));
			location.reload();
		} catch (err) {
			restoreError =
				err instanceof BackupValidationError
					? `${err.message} Your existing data is unchanged.`
					: err instanceof Error
						? `${err.message} Some data may have been lost — re-import a valid backup.`
						: 'Restore failed partway through. Some data may have been lost — re-import a valid backup.';
			restoring = false;
		}
	}

	function openClearDialog(action: ClearAction) {
		clearError = null;
		activeDialog = action;
	}

	async function handleClearConfirm() {
		if (!activeDialog) return;
		clearingData = true;
		clearError = null;
		try {
			await clearFns[activeDialog]();
		} catch (err) {
			clearError = err instanceof Error ? err.message : 'Could not clear data. Please try again.';
			clearingData = false;
		}
	}

	async function handleLoadSeedData() {
		seedingData = true;
		await loadDebugSeedData();
	}
</script>

<svelte:head>
	<title>Data &amp; backup — {APP_NAME}</title>
</svelte:head>

<div class="page page--wide">
	<SettingsSubHeader title="Data & backup" />

	<section class="settings-section">
		<h2 class="settings-section__title">Backup</h2>
		<div class="data-action">
			<p class="data-action__desc">
				Export all your workout data — sessions, programs, exercises, habits, activities, health
				readings, and kept Year audits — as a JSON file. On a phone, Export opens the share sheet so
				you can
				<strong>Save to Files</strong>, Mail, or AirDrop. On desktop it downloads the file. Keep the
				file until you've confirmed the restore on the other device. A few months of history is
				typically around 1&nbsp;MB — fine as an email attachment.
			</p>
			<button
				class="data-action__btn data-action__btn--primary"
				onclick={handleExport}
				disabled={exporting}
				aria-busy={exporting}
			>
				{#if exporting}Exporting…{:else}Export backup{/if}
			</button>
		</div>

		<div class="data-action">
			<p class="data-action__desc">
				Restore from a backup file. This <strong>replaces</strong> all workout data on this device. The
				file is fully written and verified in a staging area first — if that fails, your existing data
				is left unchanged.
			</p>
			<button
				class="data-action__btn data-action__btn--secondary"
				onclick={openFilePicker}
			>
				Restore from backup
			</button>
			<input
				bind:this={fileInput}
				type="file"
				accept=".json,application/json"
				class="data-action__file-input"
				onchange={handleFileSelected}
				aria-hidden="true"
				tabindex="-1"
			/>
		</div>
	</section>

	<section
		class="backup-reminder"
		aria-labelledby="backup-reminder-title"
	>
		<h2
			class="settings-section__title"
			id="backup-reminder-title"
		>
			Remind me after
		</h2>
		<p class="backup-reminder__last">{lastBackupLine}</p>
		<SegmentedControl
			options={GAP_OPTIONS}
			value={String(prefsStore.backupReminderDays)}
			label="Remind me after"
			onchange={(d) => prefsStore.setBackupReminderDays(Number(d) as ReminderGap)}
		/>
		<p class="backup-reminder__hint">
			The Overview reminds you to back up when you have new records and this many days have passed.
		</p>
	</section>

	<SettingsGroup title="Back up by QR">
		<SettingsRow
			href="/settings/data/send"
			label="Send by QR"
			detail={lastQrSent ? `Last ${formatShortDate(lastQrSent)}` : 'Show codes'}
		/>
		<SettingsRow
			href="/settings/data/receive"
			label="Receive by QR"
			detail="Use camera"
		/>
	</SettingsGroup>
	<p class="data-qr-note">
		Move data between your devices by pointing one's camera at the other's screen — no file, no
		network. The sending device is the source of truth for the dates it sends.
	</p>

	<SettingsGroup title="Clear">
		{#if prefsStore.practiceEnabled}
			<SettingsActionRow
				label="Custom exercises"
				description="Built-in exercises are kept. Your workout log stays in place."
				onclick={() => openClearDialog('exercises')}
			/>
			<SettingsActionRow
				label="Custom programs"
				description="Built-in programs are kept. Your workout log and exercises stay in place."
				onclick={() => openClearDialog('programs')}
			/>
			<SettingsActionRow
				label="Workout sessions"
				description="Session history and weight memory. Activities, programs, and exercises stay in place."
				onclick={() => openClearDialog('workoutSessions')}
			/>
		{/if}
		{#if prefsStore.activityLogEnabled}
			<SettingsActionRow
				label="Activity log"
				description="Logged runs, walks, and other activities. Workout sessions stay in place."
				onclick={() => openClearDialog('activityLog')}
			/>
		{/if}
		{#if prefsStore.habitsEnabled}
			<SettingsActionRow
				label="Habits"
				description="Habits and habit logs. Built-in habits are restored afterward."
				onclick={() => openClearDialog('habits')}
			/>
		{/if}
		<SettingsActionRow
			label="Health data"
			description="Weight and blood pressure readings."
			onclick={() => openClearDialog('health')}
		/>
		{#if prefsStore.practiceEnabled}
			<SettingsActionRow
				label="Plan goals"
				description="Goal records — start, target, and wave. Also deletes the plans they generated; logged sessions stay in place."
				onclick={() => openClearDialog('goalPlans')}
			/>
		{/if}
		{#if prefsStore.baselinesEnabled}
			<SettingsActionRow
				label="Baselines"
				description="Baseline definitions and every logged entry."
				onclick={() => openClearDialog('baselines')}
			/>
		{/if}
		<SettingsActionRow
			label="Year audits"
			description="Kept Year audits only. Habits, baselines, plans, and your logs stay in place."
			onclick={() => openClearDialog('yearAudits')}
		/>
	</SettingsGroup>

	<section class="settings-section">
		<h2 class="settings-section__title">Danger zone</h2>
		<div class="data-action">
			<p class="data-action__desc">
				Remove everything above at once — exercises, programs, workout sessions, activities, habits,
				health data, and kept Year audits. Built-in content is restored.
			</p>
			<button
				class="data-action__btn data-action__btn--danger"
				onclick={() => openClearDialog('everything')}
			>
				Clear everything
			</button>
		</div>
	</section>

	<section class="settings-section settings-section--advanced">
		<h2 class="settings-section__title">Advanced</h2>
		<div class="data-action">
			<p class="data-action__desc data-action__desc--small">
				Load ~6 months of realistic debug data — workout sessions, activities, habit logs, health
				readings, two sample plan goals (one completed, one mid-plan; visible when Workout is on),
				and two sample baselines — for testing graphs and visualizations. Existing data is kept.
				Remove with "Workout sessions", "Activity log", and "Plan goals" above.
			</p>
			<button
				class="data-action__btn data-action__btn--ghost"
				onclick={() => (showSeedConfirm = true)}
			>
				Load debug data
			</button>
		</div>
	</section>
</div>

{#if pendingBackupText && pendingExportedAt}
	<ConfirmDialog
		title="Restore this backup?"
		confirmLabel="Replace & restore"
		confirmBusyLabel="Restoring…"
		danger
		busy={restoring}
		error={restoreError}
		onconfirm={handleRestoreConfirm}
		oncancel={() => {
			pendingBackupText = null;
			pendingExportedAt = null;
			restoreError = null;
		}}
	>
		This replaces <strong>all</strong> workout data on this device with the contents of the backup
		from
		{new Date(pendingExportedAt).toLocaleDateString()}. Existing data is not touched until the
		backup has been fully staged and verified. Keep your backup file until you confirm everything
		looks right after reload. This cannot be undone.
		{#each pendingWarnings as warning (warning)}
			<br /><br /><strong>{warning}</strong>
		{/each}
	</ConfirmDialog>
{/if}

{#if activeDialog === 'exercises'}
	<ConfirmDialog
		title="Clear custom exercises?"
		confirmLabel="Clear exercises"
		confirmBusyLabel="Clearing…"
		danger
		busy={clearingData}
		error={clearError}
		onconfirm={handleClearConfirm}
		oncancel={() => (activeDialog = null)}
	>
		This removes your custom exercises. Built-in exercises are kept. This cannot be undone.
		{#if itemsInUse.length > 0}
			<br /><br /><strong>Some of these exercises are used in a program:</strong>
			<ul class="confirm-list">
				{#each itemsInUse as entry (entry.item.id)}
					<li>
						{entry.item.name} — used in {entry.programs.map((p) => p.name).join(', ')}
					</li>
				{/each}
			</ul>
			Those programs will show the exercise as missing afterward.
		{/if}
	</ConfirmDialog>
{:else if activeDialog === 'programs'}
	<ConfirmDialog
		title="Clear custom programs?"
		confirmLabel="Clear programs"
		confirmBusyLabel="Clearing…"
		danger
		busy={clearingData}
		error={clearError}
		onconfirm={handleClearConfirm}
		oncancel={() => (activeDialog = null)}
	>
		This removes your custom programs. Built-in programs are kept, and your exercises and workout
		log are unaffected. This cannot be undone.
	</ConfirmDialog>
{:else if activeDialog === 'workoutSessions'}
	<ConfirmDialog
		title="Clear workout sessions?"
		confirmLabel="Clear sessions"
		confirmBusyLabel="Clearing…"
		danger
		busy={clearingData}
		error={clearError}
		onconfirm={handleClearConfirm}
		oncancel={() => (activeDialog = null)}
	>
		This removes session history and weight memory. Activities, programs, and exercises are
		unaffected. This cannot be undone.
		{#if sessionStore.isActive}
			<br /><br />You have a session in progress — it will be discarded.
		{/if}
	</ConfirmDialog>
{:else if activeDialog === 'activityLog'}
	<ConfirmDialog
		title="Clear activity log?"
		confirmLabel="Clear activity log"
		confirmBusyLabel="Clearing…"
		danger
		busy={clearingData}
		error={clearError}
		onconfirm={handleClearConfirm}
		oncancel={() => (activeDialog = null)}
	>
		This removes all logged activities (runs, walks, and other movement you've logged). Workout
		sessions are unaffected. This cannot be undone.
	</ConfirmDialog>
{:else if activeDialog === 'habits'}
	<ConfirmDialog
		title="Clear habits?"
		confirmLabel="Clear habits"
		confirmBusyLabel="Clearing…"
		danger
		busy={clearingData}
		error={clearError}
		onconfirm={handleClearConfirm}
		oncancel={() => (activeDialog = null)}
	>
		This removes all habits and habit logs. The default habit set will be restored. This cannot be
		undone.
	</ConfirmDialog>
{:else if activeDialog === 'goalPlans'}
	<ConfirmDialog
		title="Clear plan goals?"
		confirmLabel="Clear plan goals"
		confirmBusyLabel="Clearing…"
		danger
		busy={clearingData}
		error={clearError}
		onconfirm={handleClearConfirm}
		oncancel={() => (activeDialog = null)}
	>
		This removes every goal record — active, paused, and completed — and the plans they generated.
		Logged sessions stay and can be cleared separately with "Workout sessions". This cannot be
		undone.
	</ConfirmDialog>
{:else if activeDialog === 'baselines'}
	<ConfirmDialog
		title="Clear baselines?"
		confirmLabel="Clear baselines"
		confirmBusyLabel="Clearing…"
		danger
		busy={clearingData}
		error={clearError}
		onconfirm={handleClearConfirm}
		oncancel={() => (activeDialog = null)}
	>
		This removes every baseline and all of its logged entries, including past days. This cannot be
		undone.
	</ConfirmDialog>
{:else if activeDialog === 'yearAudits'}
	<ConfirmDialog
		title="Clear Year audits?"
		confirmLabel="Clear Year audits"
		confirmBusyLabel="Clearing…"
		danger
		busy={clearingData}
		error={clearError}
		onconfirm={handleClearConfirm}
		oncancel={() => (activeDialog = null)}
	>
		This removes every kept Year audit. Your habits, baselines, plans, and logs are unaffected. This
		cannot be undone.
	</ConfirmDialog>
{:else if activeDialog === 'health'}
	<ConfirmDialog
		title="Clear health data?"
		confirmLabel="Clear health data"
		confirmBusyLabel="Clearing…"
		danger
		busy={clearingData}
		error={clearError}
		onconfirm={handleClearConfirm}
		oncancel={() => (activeDialog = null)}
	>
		This removes all weight and blood pressure readings. This cannot be undone.
	</ConfirmDialog>
{:else if activeDialog === 'everything'}
	<ConfirmDialog
		title="Clear everything?"
		confirmLabel="Clear everything"
		confirmBusyLabel="Clearing…"
		danger
		busy={clearingData}
		error={clearError}
		onconfirm={handleClearConfirm}
		oncancel={() => (activeDialog = null)}
	>
		This removes session history, activities, custom programs and exercises, habits, health
		readings, kept Year audits, and any in-progress session. Built-in content will be restored. This
		cannot be undone.
		{#if sessionStore.isActive}
			<br /><br />You have a session in progress — it will be discarded.
		{/if}
	</ConfirmDialog>
{/if}

{#if showSeedConfirm}
	<ConfirmDialog
		title="Load debug data?"
		confirmLabel="Load debug data"
		confirmBusyLabel="Loading…"
		busy={seedingData}
		onconfirm={handleLoadSeedData}
		oncancel={() => (showSeedConfirm = false)}
	>
		Adds ~6 months of randomized workout sessions, activities, habit logs, and health readings. Your
		existing data is not removed. The page will reload when done.
		{#if trackersOffForSeed.length > 0}
			<br /><br /><strong>These trackers are off, so their seeded data stays hidden:</strong>
			<ul class="confirm-list">
				{#each trackersOffForSeed as label (label)}
					<li>{label}</li>
				{/each}
			</ul>
			The data is still written — turn a tracker on in Settings to see it.
		{/if}
	</ConfirmDialog>
{/if}

<style>
	.confirm-list {
		margin-block: var(--space-2);
		padding-inline-start: var(--space-4);
	}

	/* Sits under the QR group: pull up into the group's bottom margin. */
	.data-qr-note {
		margin-block: calc(var(--space-6) * -1 + var(--space-2)) var(--space-6);
		font-size: 0.75rem;
		line-height: 1.5;
		color: var(--color-text-muted);
	}

	.settings-section {
		margin-block-end: var(--space-6);
	}

	.backup-reminder {
		margin-block-end: var(--space-6);
	}

	.backup-reminder__last {
		margin-block-end: var(--space-3);
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		font-weight: 700;
		text-transform: uppercase;
	}

	.backup-reminder__hint {
		margin-block-start: var(--space-2);
		font-size: 0.75rem;
		line-height: 1.5;
		color: var(--color-text-muted);
	}

	.settings-section__title {
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--color-text-secondary);
		margin-block-end: var(--space-3);
	}

	.settings-section--advanced {
		margin-block-start: var(--space-8);
		opacity: 0.85;
	}

	.data-action {
		margin-block-end: var(--space-5);

		&:last-child {
			margin-block-end: 0;
		}
	}

	.data-action__desc {
		font-size: 0.875rem;
		color: var(--color-text-secondary);
		line-height: 1.5;
		margin-block-end: var(--space-3);
	}

	.data-action__desc--small {
		font-size: 0.8125rem;
		color: var(--color-text-muted);
	}

	.data-action__btn {
		inline-size: 100%;
		block-size: 44px;
		border-radius: var(--radius-md);
		font-size: 0.9375rem;
		font-weight: 600;

		&:disabled {
			opacity: 0.6;
			cursor: default;
		}
	}

	.data-action__btn--primary {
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

	.data-action__btn--danger {
		background: var(--color-red);
		color: #ffffff;
	}

	.data-action__btn--secondary {
		background: var(--color-surface-3);
		color: var(--color-text-primary);
		border: var(--rule-thin) solid var(--color-border);
	}

	.data-action__file-input {
		position: absolute;
		inline-size: 1px;
		block-size: 1px;
		opacity: 0;
		pointer-events: none;
	}

	.data-action__btn--ghost {
		block-size: 40px;
		background: transparent;
		color: var(--color-text-secondary);
		border: var(--rule-thin) solid var(--color-border);
		font-size: 0.875rem;
	}
</style>
