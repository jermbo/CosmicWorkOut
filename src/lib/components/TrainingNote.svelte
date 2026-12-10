<script lang="ts">
	import ConfirmDialog from './ConfirmDialog.svelte';

	interface Props {
		onconfirm: () => void;
		oncancel: () => void;
	}

	let { onconfirm, oncancel }: Props = $props();
</script>

<ConfirmDialog
	title="Before you start"
	confirmLabel="Got it, start"
	cancelLabel="Not now"
	{onconfirm}
	{oncancel}
>
	<ul class="training-note">
		<li>
			<strong>General guidance only.</strong> This is not medical advice. If you have a health condition,
			an injury, or are pregnant, check with a doctor first.
		</li>
		<li>
			<strong>Warm up.</strong> Move for 5 minutes, then do 1-2 light sets of your first lift.
		</li>
		<li>
			<strong>Pick the right weight.</strong> End each set with 2-3 good reps left in the tank. Form comes
			before weight.
		</li>
		<li>
			<strong>Progress slowly.</strong> When every set reaches the top of its range, add one weight step
			next time.
		</li>
		<li><strong>Stop</strong> if you feel sharp pain, dizziness, or chest pain.</li>
	</ul>
</ConfirmDialog>

<style>
	.training-note {
		display: grid;
		gap: var(--space-2);
		padding-inline-start: var(--space-4);
		text-align: start;
	}
</style>
