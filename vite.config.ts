import adapterBun from '@sveltejs/adapter-bun';
import adapterVercel from '@sveltejs/adapter-vercel';

import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import tailwindcss from '@tailwindcss/vite';
import { yaxa } from 'yaxa-svelte/vite';
import { defineConfig } from 'vite';

const isBun = process.env.DEPLOY_TARGET === 'bun';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			preprocess: vitePreprocess(),
			compilerOptions: {
				runes: true
			},
			adapter: isBun
				? adapterBun({
						precompress: true,
						serverOptions: {
							idleTimeout: 30
						}
					})
				: adapterVercel({ runtime: 'nodejs24.x' })
		}),
		yaxa()
	]
});
