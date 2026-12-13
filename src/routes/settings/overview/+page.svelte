<script lang="ts">
	import { APP_NAME } from '#lib/app';
	import OverviewLayoutEditor from '#lib/components/OverviewLayoutEditor.svelte';
	import SettingsSubHeader from '#lib/components/SettingsSubHeader.svelte';
</script>

<svelte:head>
	<title>Overview layout — {APP_NAME}</title>
</svelte:head>

<!-- Kept so old links work; the same editor lives on Settings → Personalization (US-046). -->
<div class="page page--wide">
	<SettingsSubHeader title="Overview layout" />
	<OverviewLayoutEditor />
</div>
