<script lang="ts">
	import BottomSheet from './BottomSheet.svelte';
	import SheetHeader from './SheetHeader.svelte';
	import SheetBody from './SheetBody.svelte';
	import SettingsRow from './SettingsRow.svelte';

	let { onClose }: { onClose: () => void } = $props();
</script>

<BottomSheet
	onclose={onClose}
	maxHeight="60dvh"
>
	<SheetBody>
		<SheetHeader
			title="More"
			{onClose}
		/>
		<div class="more-flyout">
			<SettingsRow
				href="/year"
				label="Year"
				onclick={onClose}
			/>
			<SettingsRow
				href="/settings"
				label="Settings"
				onclick={onClose}
			/>
		</div>
	</SheetBody>
</BottomSheet>

<style>
	.more-flyout {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
		padding-inline: var(--space-5);
	}
</style>
