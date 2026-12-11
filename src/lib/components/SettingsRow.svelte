<script lang="ts">
	/* eslint-disable svelte/no-navigation-without-resolve -- dynamic href props use resolveHref() */
	import { resolveHref } from '#lib/navigation';
	import type { Snippet } from 'svelte';
	import Icon from './Icon.svelte';

	type Props = {
		href: string;
		label: string;
		detail?: string;
		preview?: Snippet;
		onclick?: () => void;
	};

	let { href, label, detail, preview, onclick }: Props = $props();
</script>

<a
	href={resolveHref(href)}
	class="settings-row"
	{onclick}
>
	<span class="settings-row__label">{label}</span>
	<span class="settings-row__trailing">
		{#if preview}
			{@render preview()}
		{:else if detail}
			<span class="settings-row__detail">{detail}</span>
		{/if}
		<Icon
			name="chevron-right"
			size={18}
		/>
	</span>
</a>

<style>
	.settings-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-3);
		min-block-size: 56px;
		padding-inline: var(--space-4);
		padding-block: var(--space-3);
		background: var(--color-ink);
		border: var(--rule) solid var(--color-paper);
		text-decoration: none;
		color: inherit;

		&:active {
			background: var(--color-paper);
			--color-text-primary: var(--color-ink);
			--color-text-secondary: var(--color-ink);
			--color-text-muted: var(--color-ink);
		}
	}

	.settings-row__label {
		font-size: 0.875rem;
		font-weight: 700;
		text-transform: uppercase;
		color: var(--color-text-primary);
	}

	.settings-row__trailing {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		min-inline-size: 0;
	}

	.settings-row__detail {
		font-size: 0.75rem;
		text-transform: uppercase;
		color: var(--color-text-muted);
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.settings-row__trailing :global(.icon) {
		color: var(--color-text-muted);
		flex-shrink: 0;
	}
</style>
