<!--
	Loops QR codes on a canvas (Send by QR, US-057). A thin wrapper over the QR transfer's
	`playCodes`, which draws dark modules on white at a whole number of pixels per module;
	the canvas is scaled up with pixelated rendering, so every square stays sharp.
-->
<script lang="ts">
	import { playCodes } from '#lib/qrTransfer/browser';

	type Props = {
		codes: string[];
		/** Milliseconds each code stays on screen. */
		intervalMs: number;
		/** Index of the code showing now. */
		current?: number;
	};

	let { codes, intervalMs, current = $bindable(0) }: Props = $props();

	let canvas = $state<HTMLCanvasElement>();

	$effect(() => {
		if (!canvas) return;
		return playCodes(canvas, codes, intervalMs, (index) => (current = index));
	});
</script>

<div
	class="animated-qr"
	role="img"
	aria-label="QR code {current + 1} of {codes.length}"
>
	<canvas
		bind:this={canvas}
		class="animated-qr__canvas"
	></canvas>
</div>

<style>
	.animated-qr__canvas {
		display: block;
		inline-size: 100%;
		aspect-ratio: 1;
		image-rendering: pixelated;
		background: #ffffff;
	}
</style>
