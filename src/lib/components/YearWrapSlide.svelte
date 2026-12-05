<!--
	One slide of Year wrap (US-070): a kicker, one big number, and a line or two. The
	numbers tally up from 0 (CountUp shows them at once under reduced motion). Colours
	follow the tracker of the slide. There is no share control on a slide.
-->
<script lang="ts">
	import { formatCount, formatMinutes, formatVolume } from '#lib/format';
	import { formatShortDate } from '#lib/date';
	import type { WrapSlide } from '#lib/year/wrap';
	import CountUp from './CountUp.svelte';
	import Mascot from './Mascot.svelte';

	let { slide }: { slide: WrapSlide } = $props();

	const STREAK_FIELD = {
		practice: 'train',
		habits: 'habit',
		activity: 'active',
		health: 'health',
		baselines: 'base',
	} as const;

	let field = $derived.by(() => {
		switch (slide.kind) {
			case 'workouts':
			case 'highlight':
				return 'train';
			case 'habits':
				return 'habit';
			case 'activity':
				return 'active';
			case 'mood':
				return 'health';
			case 'streak':
				return STREAK_FIELD[slide.tracker];
			default:
				return 'ink';
		}
	});

	function plural(n: number, word: string): string {
		return `${formatCount(n)} ${word}${n === 1 ? '' : 's'}`;
	}

	function signed(n: number): string {
		return n > 0 ? `+${n}` : String(n);
	}
</script>

<article
	class="wrap-slide"
	data-field={field}
	data-kind={slide.kind}
>
	{#if slide.kind === 'hello'}
		<p class="wrap-slide__kicker">Year wrap</p>
		<p class="wrap-slide__big wrap-slide__big--year">{slide.year}</p>
		<p class="wrap-slide__line">{slide.message}</p>
		{#if !slide.thin}
			<p class="wrap-slide__sub">Here is your year, from your logs.</p>
		{/if}
	{:else if slide.kind === 'workouts'}
		<p class="wrap-slide__kicker">Workouts logged</p>
		<p class="wrap-slide__big"><CountUp value={slide.sessions} /></p>
		<p class="wrap-slide__line">{slide.sessions === 1 ? 'session' : 'sessions'}</p>
		<p class="wrap-slide__sub">
			{formatMinutes(slide.minutes)} of training · {plural(slide.sets, 'set')}
		</p>
	{:else if slide.kind === 'highlight'}
		{#if slide.highlight.type === 'lift'}
			<p class="wrap-slide__kicker">Biggest lift</p>
			<p class="wrap-slide__big">
				<CountUp value={slide.highlight.weight} /><span class="wrap-slide__unit"
					>{slide.highlight.unit}</span
				>
			</p>
			<p class="wrap-slide__line">{slide.highlight.name} × {slide.highlight.reps}</p>
			<p class="wrap-slide__sub">{formatShortDate(slide.highlight.date)}</p>
		{:else}
			<p class="wrap-slide__kicker">Biggest session</p>
			<p class="wrap-slide__big">{formatVolume(slide.highlight.volume)}</p>
			<p class="wrap-slide__line">of volume in one session</p>
			<p class="wrap-slide__sub">{formatShortDate(slide.highlight.date)}</p>
		{/if}
	{:else if slide.kind === 'habits'}
		<p class="wrap-slide__kicker">Habits</p>
		<p class="wrap-slide__big"><CountUp value={slide.daysLogged} /></p>
		<p class="wrap-slide__line">{slide.daysLogged === 1 ? 'day' : 'days'} with a habit logged</p>
		{#if slide.top}
			<p class="wrap-slide__sub">Most kept: {slide.top.name}, {plural(slide.top.days, 'day')}</p>
		{/if}
	{:else if slide.kind === 'activity'}
		<p class="wrap-slide__kicker">Activity mix</p>
		<p class="wrap-slide__big"><CountUp value={slide.entries} /></p>
		<p class="wrap-slide__line">{slide.entries === 1 ? 'activity' : 'activities'} logged</p>
		<p class="wrap-slide__sub">{formatMinutes(slide.minutes)} moving</p>
		{#if slide.mix.length > 0}
			<ul class="wrap-slide__mix">
				{#each slide.mix as part (part.name)}
					<li><span>{part.name}</span><span>{formatCount(part.count)}</span></li>
				{/each}
			</ul>
		{/if}
	{:else if slide.kind === 'mood'}
		<p class="wrap-slide__kicker">Mood</p>
		<p class="wrap-slide__big">{signed(slide.average)}</p>
		<p class="wrap-slide__line">average mood</p>
		<p class="wrap-slide__sub">
			Most days: {slide.topLabel} · {plural(slide.days, 'day')} logged
		</p>
	{:else if slide.kind === 'streak'}
		<p class="wrap-slide__kicker">Longest streak</p>
		<p class="wrap-slide__big"><CountUp value={slide.count} /></p>
		<p class="wrap-slide__line">{slide.unit}s in a row</p>
		<p class="wrap-slide__sub">{slide.label}</p>
	{:else}
		<div class="wrap-slide__star">
			<Mascot
				scale={6}
				idle
			/>
		</div>
		<p class="wrap-slide__line wrap-slide__line--closing">{slide.line}</p>
	{/if}
</article>

<style>
	.wrap-slide {
		--slide-color: var(--color-paper);
		container-type: inline-size;
		display: flex;
		flex-direction: column;
		justify-content: flex-end;
		gap: var(--space-2);
		flex: 1;
		min-block-size: 0;
		min-inline-size: 0;
		box-sizing: border-box;
		/* Leave room on the right/bottom for the hard shadow. */
		margin-inline-end: 4px;
		margin-block-end: 4px;
		padding: var(--space-5) var(--space-4) var(--space-6);
		background: var(--color-ink);
		border: var(--rule) solid var(--color-paper);
		box-shadow: 4px 4px 0 var(--slide-color);
		overflow-x: hidden;
		overflow-y: auto;
		animation: slide-in 280ms cubic-bezier(0.2, 0.9, 0.3, 1) both;

		&[data-field='train'] {
			--slide-color: var(--field-train);
		}
		&[data-field='habit'] {
			--slide-color: var(--field-habit);
		}
		&[data-field='active'] {
			--slide-color: var(--field-active);
		}
		&[data-field='health'] {
			--slide-color: var(--field-health);
		}
		&[data-field='base'] {
			--slide-color: var(--field-base);
		}
	}

	@keyframes slide-in {
		from {
			opacity: 0;
			transform: translateY(12px);
		}
	}

	.wrap-slide__kicker {
		font-family: var(--font-mono);
		font-size: 0.6875rem;
		font-weight: 700;
		letter-spacing: 0.06em;
		text-transform: uppercase;
		color: var(--slide-color);
	}

	.wrap-slide__big {
		font-family: var(--font-display);
		/* Unbounded is wide — keep stats under the slide width on a phone. */
		font-size: clamp(2.25rem, 18cqi, 5rem);
		font-weight: 900;
		line-height: 0.95;
		letter-spacing: -0.05em;
		color: var(--slide-color);
		max-inline-size: 100%;
	}

	.wrap-slide__big--year {
		/* Four digits of Unbounded need ~20% of the slide each. */
		font-size: min(3.5rem, 20cqi);
		letter-spacing: -0.07em;
		white-space: nowrap;
	}

	.wrap-slide__unit {
		margin-inline-start: var(--space-2);
		font-size: clamp(1rem, 4vw, 1.5rem);
		letter-spacing: 0;
		text-transform: uppercase;
		white-space: normal;
	}

	.wrap-slide__line {
		font-family: var(--font-display);
		font-size: clamp(1rem, 4.2vw, 1.25rem);
		font-weight: 800;
		line-height: 1.2;
		text-transform: uppercase;
		color: var(--color-text-primary);
		overflow-wrap: anywhere;
	}

	.wrap-slide__line--closing {
		text-transform: none;
		font-size: clamp(1.125rem, 4.5vw, 1.5rem);
	}

	.wrap-slide__sub {
		font-size: 0.8125rem;
		line-height: 1.45;
		color: var(--color-text-secondary);
		overflow-wrap: anywhere;
	}

	.wrap-slide__mix {
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
		margin-block-start: var(--space-3);
		max-block-size: 40%;
		overflow: auto;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;

		li {
			display: flex;
			justify-content: space-between;
			gap: var(--space-3);
			padding-block-end: var(--space-1);
			border-block-end: 1px solid var(--color-text-muted);
		}
	}

	.wrap-slide__star {
		display: flex;
		justify-content: center;
		margin-block-end: var(--space-3);
	}

	@media (min-width: 480px) {
		.wrap-slide {
			padding: var(--space-6) var(--space-5);
			box-shadow: 6px 6px 0 var(--slide-color);
		}

		.wrap-slide__kicker {
			font-size: 0.75rem;
		}

		.wrap-slide__sub {
			font-size: 0.875rem;
		}
	}
</style>
