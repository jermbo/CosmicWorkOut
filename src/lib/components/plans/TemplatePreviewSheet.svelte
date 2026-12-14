<!--
	What a built-in template asks of you, before you pick it (US-078): level, days, weeks,
	session time, each day's exercises, and the equipment. Reads only local data.
-->
<script lang="ts">
	import type { Program, Routine } from '#lib/db/types';
	import { programStore } from '#lib/stores/program.svelte';
	import BottomSheet from '../BottomSheet.svelte';
	import SheetBody from '../SheetBody.svelte';
	import SheetHeader from '../SheetHeader.svelte';
	import Button from '../Button.svelte';

	type Props = {
		template: Program;
		onStart: () => void;
		onClose: () => void;
	};

	let { template, onStart, onClose }: Props = $props();

	/** The exercises of a routine with their sets × reps, in order. */
	function slotsOf(routine: Routine) {
		return routine.sections.flatMap((section) =>
			section.items.map((ri) => {
				const item = programStore.getItemById(ri.itemId);
				return {
					itemId: ri.itemId,
					name: item?.name ?? ri.itemId,
					cue: item?.cue ?? '',
					dose: `${ri.sets ?? item?.defaultSets ?? 1} × ${ri.reps ?? item?.defaultReps ?? '8'}`,
				};
			}),
		);
	}

	/** A key for a week's content, so weeks that read the same are shown once. */
	function weekKey(routines: Routine[]): string {
		return routines
			.map(
				(r) =>
					`${r.name}:${slotsOf(r)
						.map((s) => `${s.itemId} ${s.dose}`)
						.join(',')}`,
			)
			.join('|');
	}

	let weeks = $derived(template.weeks.filter((w) => w.routines.length > 0));
	let sameEveryWeek = $derived(new Set(weeks.map((w) => weekKey(w.routines))).size <= 1);
	let shownWeeks = $derived(sameEveryWeek ? weeks.slice(0, 1) : weeks);

	let minutes = $derived(
		weeks.flatMap((w) => w.routines.map((r) => r.estMin)).filter((m): m is number => m != null),
	);
	let timeLabel = $derived.by(() => {
		if (minutes.length === 0) return null;
		const lo = Math.min(...minutes);
		const hi = Math.max(...minutes);
		return lo === hi ? `about ${lo} min` : `about ${lo}–${hi} min`;
	});

	let header = $derived(
		[
			template.level === 'intermediate' ? 'Intermediate' : template.level ? 'Beginner' : null,
			`${template.daysPerWeek} days`,
			`${template.durationWeeks} weeks`,
			timeLabel,
		]
			.filter(Boolean)
			.join(' · '),
	);

	let equipment = $derived([
		...new Set(
			weeks.flatMap((week) =>
				week.routines.flatMap((routine) =>
					routine.sections.flatMap((section) =>
						section.items.flatMap((ri) => programStore.getItemById(ri.itemId)?.equipment ?? []),
					),
				),
			),
		),
	]);

	/** The exercise whose form cue is open, by week, day, and place. */
	let openCue = $state<string | null>(null);
</script>

<BottomSheet
	onclose={onClose}
	maxHeight="92dvh"
>
	<SheetBody>
		<SheetHeader
			title={template.name}
			{onClose}
		/>

		<div class="preview">
			<p class="preview__meta">{header}</p>

			{#each shownWeeks as week (week.weekNumber)}
				<p class="preview__week">
					{#if sameEveryWeek}Same every week{:else}Week {week.weekNumber}{/if}
				</p>
				{#each week.routines as routine (routine.id)}
					<section class="preview__day">
						<h3 class="preview__day-name">
							{#if routine.letter}<span class="preview__letter">{routine.letter}</span>{/if}
							{routine.name}
						</h3>
						<ul class="preview__list">
							{#each slotsOf(routine) as slot, i (i)}
								{@const key = `${week.weekNumber}-${routine.id}-${i}`}
								<li>
									<button
										type="button"
										class="preview__exercise"
										aria-expanded={openCue === key}
										onclick={() => (openCue = openCue === key ? null : key)}
									>
										<span class="preview__name">{slot.name}</span>
										<span class="preview__dose">{slot.dose}</span>
									</button>
									{#if openCue === key && slot.cue}
										<p class="preview__cue">{slot.cue}</p>
									{/if}
								</li>
							{/each}
						</ul>
					</section>
				{/each}
			{/each}

			{#if equipment.length > 0}
				<section class="preview__day">
					<h3 class="preview__day-name">Equipment</h3>
					<p class="preview__equipment">{equipment.join(' · ')}</p>
				</section>
			{/if}

			<Button
				bold
				onclick={onStart}>Start this plan</Button
			>
		</div>
	</SheetBody>
</BottomSheet>

<style>
	.preview {
		display: flex;
		flex-direction: column;
		gap: var(--space-4);
		padding-block-end: var(--space-4);
	}

	.preview__meta {
		font-family: var(--font-mono);
		font-size: 0.8125rem;
		font-weight: 700;
		text-transform: uppercase;
	}

	.preview__week {
		font-size: 0.75rem;
		font-weight: 700;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: var(--color-text-secondary);
	}

	.preview__day {
		border: var(--rule-thin) solid var(--color-border);
		padding: var(--space-3);
	}

	.preview__day-name {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin-block-end: var(--space-2);
		font-family: var(--font-display);
		text-transform: uppercase;
		font-size: 0.9375rem;
		font-weight: 900;
		letter-spacing: -0.02em;
	}

	.preview__letter {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		inline-size: 22px;
		block-size: 22px;
		background: var(--color-paper);
		color: var(--color-ink);
		font-size: 0.75rem;
	}

	.preview__list {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.preview__exercise {
		display: flex;
		justify-content: space-between;
		gap: var(--space-3);
		inline-size: 100%;
		min-block-size: 36px;
		align-items: center;
		text-align: start;
		font-size: 0.875rem;
		color: var(--color-text-primary);
	}

	.preview__dose {
		flex-shrink: 0;
		font-family: var(--font-mono);
		font-size: 0.75rem;
		color: var(--color-text-secondary);
	}

	.preview__cue {
		margin-block-end: var(--space-2);
		font-size: 0.75rem;
		line-height: 1.4;
		color: var(--color-text-muted);
	}

	.preview__equipment {
		font-size: 0.875rem;
		line-height: 1.5;
		color: var(--color-text-secondary);
	}
</style>
