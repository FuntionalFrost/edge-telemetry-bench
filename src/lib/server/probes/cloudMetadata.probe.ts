// src/lib/server/probes/cloudMetadata.probe.ts
import type { DiagnosticProbe } from '../types';

export const cloudMetadataProbe: DiagnosticProbe<'cloudMetadata'> = {
	type: 'cloudMetadata',
	async run({ request }) {
		const headers = request.headers;
		const env =
			typeof process !== 'undefined' ? process.env : ({} as Record<string, string | undefined>);

		let platform = 'Standard V8 / Node.js Runtime';
		let region = 'Local / Unknown';
		const environment =
			env.NODE_ENV || (env.VERCEL_ENV ? `Vercel (${env.VERCEL_ENV})` : 'Development');

		if (env.VERCEL || headers.has('x-vercel-id')) {
			platform = 'Vercel Serverless / Edge Platform';
			region =
				env.VERCEL_REGION || headers.get('x-vercel-id')?.split('::')[0] || 'Auto Edge Region';
		} else if (env.RENDER || env.RENDER_SERVICE_ID || env.RENDER_EXTERNAL_HOSTNAME) {
			platform = 'Render Cloud Container';
			region = env.RENDER_REGION || 'render-global';
		} else if (env.FLY_APP_NAME || env.FLY_REGION) {
			platform = 'Fly.io MicroVM';
			region = env.FLY_REGION || 'fly-global';
		} else if (env.RAILWAY_ENVIRONMENT || env.RAILWAY_PROJECT_ID) {
			platform = 'Railway Cloud Container';
			region = env.RAILWAY_REGION || 'railway-global';
		} else if (env.AWS_REGION || env.AWS_EXECUTION_ENV) {
			platform = 'AWS Lambda / Hypervisor';
			region = env.AWS_REGION || 'aws-global';
		} else if (
			'WebSocketPair' in globalThis ||
			(headers.has('cf-ray') && typeof process === 'undefined')
		) {
			platform = 'Cloudflare Workers / v8 Isolate';
			region = headers.get('cf-ray')?.split('-')[1] || 'cf-edge';
		} else if ('Deno' in globalThis) {
			platform = 'Deno Deploy Subhosting';
			region = env.DENO_REGION || 'deno-global';
		}

		const bunVersion =
			'Bun' in globalThis ? (globalThis as { Bun?: { version?: string } }).Bun?.version : undefined;

		if (bunVersion && platform === 'Standard V8 / Node.js Runtime') {
			platform = 'Standard JSC / Bun Runtime';
		}

		const nodeVersion = bunVersion
			? `Bun v${bunVersion} (JSC)`
			: typeof process !== 'undefined' && process.version
				? process.version
				: 'Edge V8 Engine';
		const architecture =
			typeof process !== 'undefined' && process.arch
				? `${process.platform} (${process.arch})`
				: 'Isolate WebAssembly sandbox';

		return {
			platform,
			region,
			environment,
			nodeVersion,
			architecture
		};
	}
};
