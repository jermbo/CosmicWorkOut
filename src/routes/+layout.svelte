<script lang="ts">
	import { APP_NAME } from '#lib/app';
	import { page } from '$app/state';
	import { onNavigate } from '$app/navigation';
	import { onMount } from 'svelte';
	import { installPress } from '#lib/feedback/press';
	import { prefersReducedMotion } from '#lib/feedback';
	import '../app.css';
	import { initDB } from '#lib/db/database';
	import { prefsStore } from '#lib/stores/prefs.svelte';
	import { programStore } from '#lib/stores/program.svelte';
	import { sessionStore } from '#lib/stores/session.svelte';
	import { habitStore } from '#lib/stores/habits.svelte';
	import { activityStore } from '#lib/stores/activities.svelte';
	import { healthStore } from '#lib/stores/health.svelte';
	import { goalPlanStore } from '#lib/stores/goalPlans.svelte';
	import { baselineStore } from '#lib/stores/baselines.svelte';
	import { yearAuditStore } from '#lib/stores/yearAudits.svelte';
	import BottomNav from '#lib/components/BottomNav.svelte';
	import MascotPeek from '#lib/components/MascotPeek.svelte';
	import SessionOverlay from '#lib/components/SessionOverlay.svelte';
	import SessionComplete from '#lib/components/SessionComplete.svelte';
	import Toaster from '#lib/components/Toaster.svelte';
	import AppIntro from '#lib/components/AppIntro.svelte';
	import { introStore } from '#lib/stores/intro.svelte';

	let { children } = $props();

	let appReady = $state(false);
	let loadError = $state(false);
	// A fresh load: settings and a waiting session are read from localStorage at once,
	// so the intro knows whether to play before the stores load (US-081 1c, 4a).
	let sessionWaits = false;
	try {
		prefsStore.load();
		// Practice owns sessions — with it off, a leftover session must not resurface.
		sessionWaits = prefsStore.practiceEnabled && sessionStore.checkForRecovery();
	} catch (e) {
		console.error('Startup failed:', e);
		loadError = true;
	}
	let hasRecoverableSession = $state(sessionWaits);
	introStore.playing = !sessionWaits && !prefersReducedMotion();

	onMount(() => installPress());

	// Page changes slide through the View Transitions API where the browser has it
	// (v1.12.0). The nav keeps its own view-transition-name, so it stays put.
	onNavigate((navigation) => {
		if (!document.startViewTransition || prefersReducedMotion()) return;
		if (navigation.from?.url.pathname === navigation.to?.url.pathname) return;
		return new Promise((resolve) => {
			document.startViewTransition(async () => {
				resolve();
				await navigation.complete;
			});
		});
	});

	onMount(async () => {
		try {
			await initDB();
			await Promise.all([
				programStore.load(),
				habitStore.load(),
				activityStore.load(),
				healthStore.load(),
				goalPlanStore.load(),
				baselineStore.load(),
				yearAuditStore.load(),
			]);
		} catch (e) {
			console.error('Startup failed:', e);
			loadError = true;
		} finally {
			appReady = true;
		}
	});

	function handleResumeSession() {
		sessionStore.recoverSession();
		hasRecoverableSession = false;
	}

	function handleDiscardSession() {
		sessionStore.abandon();
		hasRecoverableSession = false;
	}
</script>

<div class="app">
	<Toaster />
	{#if introStore.playing}
		<AppIntro ondone={() => (introStore.playing = false)} />
	{/if}
	{#if appReady && loadError}
		<div
			class="app-loading"
			role="alert"
		>
			<div class="app-error">
				<p class="app-error__title">Couldn't load your data</p>
				<p class="app-error__body">
					Something went wrong while starting up. Try reloading — your data on this device is safe.
				</p>
				<button
					class="app-error__btn"
					onclick={() => location.reload()}
				>
					Reload
				</button>
			</div>
		</div>
	{:else if appReady}
		<main
			class="app__main"
			id="main-content"
			class:app__main--immersive={page.url.pathname.match(/^\/year\/\d{4}\/wrap\/?$/)}
		>
			{@render children()}
		</main>

		<!-- Year wrap is full-screen on a phone; hide the bar and the peek star. -->
		{#if !page.url.pathname.match(/^\/year\/\d{4}\/wrap\/?$/)}
			<BottomNav pathname={page.url.pathname} />
			<MascotPeek />
		{/if}

		{#if prefsStore.practiceEnabled}
			{#if sessionStore.isActive}
				<SessionOverlay />
			{/if}

			{#if sessionStore.isComplete}
				<SessionComplete />
			{/if}
		{/if}

		{#if hasRecoverableSession}
			<div
				class="recovery-banner"
				role="alertdialog"
				aria-labelledby="recovery-title"
				aria-modal="true"
			>
				<p
					class="recovery-banner__title"
					id="recovery-title"
				>
					Resume session?
				</p>
				<p class="recovery-banner__body">You have an unfinished session to resume.</p>
				<div class="recovery-banner__actions">
					<button
						class="recovery-banner__btn recovery-banner__btn--resume"
						onclick={handleResumeSession}
					>
						Resume
					</button>
					<button
						class="recovery-banner__btn recovery-banner__btn--discard"
						onclick={handleDiscardSession}
					>
						Discard
					</button>
				</div>
			</div>
		{/if}
	{:else}
		<div
			class="app-loading"
			aria-busy="true"
			aria-label={`Loading ${APP_NAME}`}
		>
			<div
				class="app-loading__spinner"
				role="status"
			>
				<span class="sr-only">Loading…</span>
			</div>
		</div>
	{/if}
</div>
