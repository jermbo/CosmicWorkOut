<!--
	The intro on a fresh load (US-081): the name stamps down as a Health-yellow card,
	holds, and fades in steps. 0.7 s stamp + 1.3 s hold + 0.25 s fade. A tap ends it.
	The layout decides whether it plays; this only draws it and says when it is done.
-->
<script lang="ts">
	import { onMount } from 'svelte';

	let { ondone }: { ondone: () => void } = $props();

	const FADE_AT_MS = 2000;
	const DONE_AT_MS = 2250;

	let fading = $state(false);

	onMount(() => {
		const fade = setTimeout(() => (fading = true), FADE_AT_MS);
		const done = setTimeout(ondone, DONE_AT_MS);
		return () => {
			clearTimeout(fade);
			clearTimeout(done);
		};
	});
</script>

<button
	type="button"
	class="intro"
	class:intro--fading={fading}
	aria-label="Skip intro"
	onclick={ondone}
>
	<span class="intro__card">
		<span class="intro__cosmic">Cosmic</span>
		<span class="intro__workout">Workout</span>
	</span>
</button>

<style>
	.intro {
		position: fixed;
		inset: 0;
		z-index: 300;
		display: grid;
		place-items: center;
		padding: 0;
		border: 0;
		background: var(--color-bg);
		cursor: pointer;
		opacity: 1;
		transition: opacity 250ms steps(4);
	}

	.intro--fading {
		opacity: 0;
	}

	.intro__card {
		display: grid;
		justify-items: center;
		padding: 1rem 1.5rem 1.1rem;
		background: var(--field-health);
		color: var(--color-ink);
		border: 3px solid var(--color-paper);
		font-family: var(--font-display);
		line-height: 1;
		box-shadow: var(--shadow-hard);
		animation: stamp 700ms steps(7) both;
	}

	.intro__cosmic {
		margin-bottom: 0.35rem;
		font-size: 1.1rem;
		font-weight: 600;
		letter-spacing: 0.3em;
		text-transform: uppercase;
	}

	.intro__workout {
		font-size: 2.4rem;
		font-weight: 800;
	}

	@keyframes stamp {
		0% {
			opacity: 0;
			transform: translate(-18px, -18px) scale(1.25);
			box-shadow: 24px 24px 0 var(--color-paper);
		}
		30% {
			opacity: 1;
		}
		70% {
			transform: translate(calc(var(--press-offset) * -1), calc(var(--press-offset) * -1)) scale(1);
			box-shadow: calc(var(--press-offset) * 2) calc(var(--press-offset) * 2) 0 var(--color-paper);
		}
		85% {
			transform: translate(var(--press-offset), var(--press-offset));
			box-shadow: 0 0 0 var(--color-paper);
		}
		100% {
			opacity: 1;
			transform: translate(0, 0);
			box-shadow: var(--shadow-hard);
		}
	}
</style>
