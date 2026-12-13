<script lang="ts">
	import { APP_NAME } from '#lib/app';
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { todayIso } from '#lib/date';
	import { resolve } from '$app/paths';
	import { yearStore } from '#lib/stores/year.svelte';
	import { canOpenWrap, wrapSlides } from '#lib/year/wrap';
	import YearWrapSlide from '#lib/components/YearWrapSlide.svelte';
	import Button from '#lib/components/Button.svelte';
	import { markSeasonOpened } from '#lib/mascot/seasonFlags';

	/*
	 * Year wrap (US-070): a slideshow of one calendar year, built from the logs each time
	 * this page opens. Full-screen on the phone (bottom nav is hidden). Nothing is stored
	 * and nothing can be shared. A year that Year home does not offer shows a message.
	 */
	let year = $derived(Number(page.params.year));
	let open = $derived(/^\d{4}$/.test(page.params.year ?? '') && canOpenWrap(year, todayIso()));

	// Opening the wrap for the ending year in December quiets the star's nudge (US-073 1c).
	$effect(() => {
		if (open) markSeasonOpened('wrap', year, todayIso());
	});

	let slides = $derived(
		open ? wrapSlides({ ...yearStore.logs, toggles: yearStore.toggles, year }) : [],
	);

	let index = $state(0);
	let current = $derived(slides[Math.min(index, slides.length - 1)]);
	let isFirst = $derived(index <= 0);
	let isLast = $derived(index >= slides.length - 1);

	function next(): void {
		if (isLast) {
			void goto(resolve('/year'));
			return;
		}
		index += 1;
	}

	function back(): void {
		if (!isFirst) index -= 1;
	}

	/** A tap on the left third goes back; anywhere else goes on. */
	function onStageTap(event: MouseEvent): void {
		const box = (event.currentTarget as HTMLElement).getBoundingClientRect();
		if (event.clientX - box.left < box.width / 3) back();
		else next();
	}

	function onKey(event: KeyboardEvent): void {
		if (!open) return;
		if (event.key === 'ArrowRight') next();
		else if (event.key === 'ArrowLeft') back();
		else if (event.key === 'Escape') void goto(resolve('/year'));
	}
</script>

<svelte:window onkeydown={onKey} />

<svelte:head>
	<title>{open ? `${year} Year wrap` : 'Year wrap'} — {APP_NAME}</title>
</svelte:head>

{#if !open}
	<div class="page wrap-closed">
		<h1 class="wrap-closed__title">Year wrap</h1>
		<p class="wrap-closed__msg">
			There is no Year wrap for {page.params.year} yet. A year opens after it ends, or in December.
		</p>
		<Button onclick={() => goto(resolve('/year'))}>Year home</Button>
	</div>
{:else if current}
	<div class="wrap">
		<header class="wrap__top">
			<ol
				class="wrap__bars"
				aria-label="Slide {index + 1} of {slides.length}"
			>
				{#each slides as slide, i (slide.kind)}
					<li
						class="wrap__bar"
						class:wrap__bar--done={i <= index}
					></li>
				{/each}
			</ol>
			<a
				class="wrap__close"
				href={resolve('/year')}
				aria-label="Close Year wrap">Close</a
			>
		</header>

		<!-- Keys and the buttons below do the same as a tap here. -->
		<!-- svelte-ignore a11y_click_events_have_key_events -->
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div
			class="wrap__stage"
			onclick={onStageTap}
		>
			{#key index}
				<YearWrapSlide slide={current} />
			{/key}
		</div>

		<footer class="wrap__actions">
			<Button
				variant="ghost"
				onclick={back}
				disabled={isFirst}
				grow>Back</Button
			>
			<Button
				onclick={next}
				grow>{isLast ? 'Done' : 'Next'}</Button
			>
		</footer>
	</div>
{/if}

<style>
	.wrap {
		/* Full viewport: bottom nav is hidden on this route. */
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		box-sizing: border-box;
		inline-size: 100%;
		min-block-size: 100dvh;
		max-block-size: 100dvh;
		padding-inline: max(var(--page-gutter), env(safe-area-inset-left))
			max(var(--page-gutter), env(safe-area-inset-right));
		padding-block: max(var(--space-3), env(safe-area-inset-top))
			max(var(--space-3), env(safe-area-inset-bottom));
		overflow: hidden;
	}

	.wrap__top {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		flex-shrink: 0;
	}

	.wrap__bars {
		display: flex;
		flex: 1;
		gap: 3px;
		min-inline-size: 0;
	}

	.wrap__bar {
		flex: 1;
		block-size: 4px;
		border-radius: 2px;
		background: var(--color-text-muted);
		opacity: 0.35;
	}

	.wrap__bar--done {
		background: var(--color-paper);
		opacity: 1;
	}

	.wrap__close {
		flex-shrink: 0;
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--color-text-muted);
		padding: var(--space-2);
		margin: calc(var(--space-2) * -1);
	}

	.wrap__stage {
		display: flex;
		flex: 1;
		flex-direction: column;
		min-block-size: 0;
		min-inline-size: 0;
		overflow: hidden;
		cursor: pointer;
	}

	.wrap__actions {
		display: flex;
		gap: var(--space-3);
		flex-shrink: 0;
	}

	.wrap-closed {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-4);
	}

	.wrap-closed__title {
		font-family: var(--font-display);
		text-transform: uppercase;
		font-size: 2.5rem;
		font-weight: 900;
		letter-spacing: -0.04em;
		line-height: 0.9;
	}

	.wrap-closed__msg {
		font-size: 0.9375rem;
		line-height: 1.5;
		color: var(--color-text-secondary);
		max-inline-size: 36ch;
	}
</style>
