<script lang="ts">
	import { APP_NAME } from '#lib/app';
	import { prefsStore } from '#lib/stores/prefs.svelte';
	import SettingsGroup from '#lib/components/SettingsGroup.svelte';
	import SettingsSubHeader from '#lib/components/SettingsSubHeader.svelte';
	import SettingsToggleRow from '#lib/components/SettingsToggleRow.svelte';
</script>

<svelte:head>
	<title>Workout — Settings — {APP_NAME}</title>
</svelte:head>

<div class="page page--wide">
	<SettingsSubHeader title="Workout" />

	<SettingsGroup title="Workout">
		<SettingsToggleRow
			label="Workout"
			description="Plans, routines, and guided sessions — with an optional goal for one focus lift. Your plans and session history are kept when off."
			checked={prefsStore.practiceEnabled}
			onchange={(v) => prefsStore.setPracticeEnabled(v)}
		/>
	</SettingsGroup>

	{#if prefsStore.practiceEnabled}
		<SettingsGroup title="During a session">
			<SettingsToggleRow
				label="Rest timer"
				description="Starts after each logged set, with the rest that the exercise card shows."
				checked={prefsStore.restTimerEnabled}
				onchange={(v) => prefsStore.setRestTimerEnabled(v)}
			/>
			<SettingsToggleRow
				label="Overload suggestions"
				description="Suggests one weight step more when you hit the top of the range on every set last time."
				checked={prefsStore.overloadSuggestionsEnabled}
				onchange={(v) => prefsStore.setOverloadSuggestionsEnabled(v)}
			/>
		</SettingsGroup>
	{/if}
</div>
