<script lang="ts">
	import { telemetryEngine } from '#lib/client/telemetry.svelte.js';
	import { Check, Copy, Download, RotateCcw } from '@lucide/svelte';
</script>

<header
	class="mb-6 flex flex-col gap-5 border-b border-white/8 pb-6 lg:flex-row lg:items-center lg:justify-between"
>
	<div>
		<div class="flex items-center gap-2.5">
			<span
				class="inline-block size-2.5 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]"
			></span>
			<h1 class="font-mono text-lg font-semibold tracking-wider text-white sm:text-xl">
				ISOLATE INTERROGATOR <span class="text-zinc-600">//</span>
				<span class="text-cyan-300">SEC.SURVEILLANCE.MESH</span>
			</h1>
		</div>
		<p class="mt-1 font-mono text-xs tracking-wide text-zinc-400">
			Adversarial benchmarking, microarchitectural side-channels, and multi-vector telemetry matrix.
		</p>
	</div>

	<!-- Tactical Telemetry HUD & Actions Toolbar -->
	<div class="flex flex-wrap items-center gap-3">
		<!-- Stream & Ingress HUD Pill -->
		<div
			role="status"
			aria-live={telemetryEngine.autoPoll ? 'off' : 'polite'}
			class="flex items-center gap-2.5 rounded-lg border border-white/10 bg-[#06080e]/96 px-3 py-1.5 shadow-lg"
		>
			<span class="relative flex size-2.5">
				{#if telemetryEngine.streamActive}
					<span
						class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"
					></span>
					<span
						class="relative inline-flex size-2.5 rounded-full bg-emerald-400 shadow-[0_0_10px_#10b981]"
					></span>
				{:else}
					<span class="relative inline-flex size-2.5 rounded-full bg-zinc-500"></span>
				{/if}
			</span>
			<span
				class="font-mono text-[11px] font-bold tracking-wider {telemetryEngine.streamActive
					? 'text-emerald-300'
					: 'text-zinc-400'}"
			>
				{telemetryEngine.streamActive ? 'STREAM ACTIVE' : 'STREAM IDLE'}
			</span>

			{#if telemetryEngine.networkLatency !== null}
				<span class="text-zinc-700">|</span>
				<span class="font-mono text-[11px] font-medium text-cyan-300">
					RTT: <strong class="font-bold text-cyan-200">{telemetryEngine.networkLatency}ms</strong>
				</span>
			{/if}

			<span class="text-zinc-700">|</span>
			<span class="font-mono text-[11px] text-zinc-300">
				VECTORS: <strong class="font-bold text-white"
					>{telemetryEngine.activeVectorCount}/{telemetryEngine.totalVectors}</strong
				>
			</span>
		</div>

		<!-- Operational Toolbar -->
		<div class="flex flex-wrap items-center gap-2">
			<!-- Auto-Poll Toggle -->
			<button
				type="button"
				onclick={() => telemetryEngine.toggleAutoPoll()}
				class="flex cursor-pointer items-center gap-1.5 rounded-md border px-2.5 py-1 font-mono text-[11px] font-semibold whitespace-nowrap transition-shadow focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400 {telemetryEngine.autoPoll
					? 'border-emerald-500/50 bg-emerald-500/20 text-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.3)]'
					: 'border-white/10 bg-zinc-900/80 text-zinc-400 hover:border-white/20 hover:text-zinc-200'}"
				title="Toggle 3.5s continuous background telemetry interrogation"
			>
				<RotateCcw
					size={12}
					class={telemetryEngine.streamActive && telemetryEngine.autoPoll ? 'animate-spin' : ''}
				/>
				{telemetryEngine.autoPoll ? 'AUTO-POLL: ON' : 'AUTO-POLL: OFF'}
			</button>

			<!-- Export JSON Trace -->
			<button
				type="button"
				onclick={() => telemetryEngine.exportTrace()}
				class="flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-zinc-900/80 px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-zinc-300 transition-colors hover:border-cyan-500/50 hover:bg-cyan-950/40 hover:text-cyan-200 hover:shadow-[0_0_12px_rgba(6,182,212,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
				title="Download full forensic JSON telemetry snapshot"
			>
				<Download size={12} class="text-cyan-400" />
				EXPORT TRACE
			</button>

			<!-- Copy Report -->
			<button
				type="button"
				onclick={() => void telemetryEngine.copySummary()}
				class="flex cursor-pointer items-center gap-1.5 rounded-md border border-white/10 bg-zinc-900/80 px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-zinc-300 transition-shadow hover:border-emerald-500/50 hover:bg-emerald-950/40 hover:text-emerald-200 hover:shadow-[0_0_12px_rgba(16,185,129,0.25)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
				title="Copy markdown diagnostic summary to clipboard"
			>
				{#if telemetryEngine.copied}
					<Check size={12} class="text-emerald-400" />
					<span class="font-semibold text-emerald-300">COPIED!</span>
				{:else}
					<Copy size={12} class="text-zinc-400" />
					COPY REPORT
				{/if}
			</button>

			<!-- GitHub Repository -->
			<a
				href="https://github.com/FuntionalFrost/edge-telemetry-bench"
				target="_blank"
				rel="noopener noreferrer"
				class="flex items-center gap-1.5 rounded-md border border-white/10 bg-zinc-900/80 px-2.5 py-1 font-mono text-[11px] font-medium whitespace-nowrap text-zinc-300 transition-colors hover:border-white/30 hover:bg-zinc-800/80 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-400"
				aria-label="View source repository on GitHub"
				title="View source repository on GitHub"
			>
				<svg
					viewBox="0 0 24 24"
					aria-hidden="true"
					class="size-3.5 shrink-0 fill-current text-zinc-300"
				>
					<path
						d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z"
					/>
				</svg>
				GITHUB
			</a>
		</div>
	</div>
</header>
