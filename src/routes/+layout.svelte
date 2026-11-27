<script lang="ts">
	import '../app.css';
	import { YaxaApp } from 'yaxa-svelte';
	import { siteConfig } from '../site.config';
	import type { Snippet } from 'svelte';

	interface Props {
		children: Snippet;
	}

	let { children }: Props = $props();
</script>

<YaxaApp
	config={siteConfig}
	class="bg-[#0d0d11] text-zinc-100 dark:bg-[#0d0d11] dark:text-zinc-100"
>
	{@render children()}
</YaxaApp>
