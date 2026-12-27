import { afterEach, describe, expect, it } from 'vitest';
import { cloudMetadataProbe } from './cloudMetadata.probe';

const ENV_KEYS = [
	'VERCEL',
	'VERCEL_ENV',
	'VERCEL_REGION',
	'RENDER',
	'RENDER_SERVICE_ID',
	'RENDER_EXTERNAL_HOSTNAME',
	'RENDER_REGION',
	'FLY_APP_NAME',
	'FLY_REGION',
	'RAILWAY_ENVIRONMENT',
	'RAILWAY_PROJECT_ID',
	'RAILWAY_REGION',
	'AWS_REGION',
	'AWS_EXECUTION_ENV'
] as const;

const originalEnv: Record<string, string | undefined> = {};
for (const key of ENV_KEYS) {
	originalEnv[key] = process.env[key];
}

function clearPlatformEnv() {
	for (const key of ENV_KEYS) {
		delete process.env[key];
	}
}

const originalBun = (globalThis as { Bun?: unknown }).Bun;

afterEach(() => {
	for (const key of ENV_KEYS) {
		if (originalEnv[key] === undefined) {
			delete process.env[key];
		} else {
			process.env[key] = originalEnv[key];
		}
	}
	if (originalBun === undefined) {
		delete (globalThis as { Bun?: unknown }).Bun;
	} else {
		(globalThis as { Bun?: unknown }).Bun = originalBun;
	}
});

describe('cloudMetadataProbe', () => {
	it('detects Vercel via environment and x-vercel-id', async () => {
		clearPlatformEnv();
		process.env.VERCEL = '1';
		process.env.VERCEL_REGION = 'iad1';

		const result = await cloudMetadataProbe.run({
			request: new Request('https://example.com', {
				headers: { 'x-vercel-id': 'iad1::abc-123' }
			})
		});

		expect(result.platform).toBe('Vercel Serverless / Edge Platform');
		expect(result.region).toBe('iad1');
	});

	it('detects Render even when requests carry a Cloudflare cf-ray header', async () => {
		clearPlatformEnv();
		process.env.RENDER = 'true';
		process.env.RENDER_REGION = 'frankfurt';

		const result = await cloudMetadataProbe.run({
			request: new Request('https://example.onrender.com', {
				headers: { 'cf-ray': 'abc123-VIE' }
			})
		});

		expect(result.platform).toBe('Render Cloud Container');
		expect(result.region).toBe('frankfurt');
	});

	it('detects Fly.io and Railway before cf-ray', async () => {
		clearPlatformEnv();
		process.env.FLY_APP_NAME = 'edge-bench';
		process.env.FLY_REGION = 'ams';

		const fly = await cloudMetadataProbe.run({
			request: new Request('https://example.fly.dev', {
				headers: { 'cf-ray': 'abc123-AMS' }
			})
		});
		expect(fly.platform).toBe('Fly.io MicroVM');
		expect(fly.region).toBe('ams');

		clearPlatformEnv();
		process.env.RAILWAY_ENVIRONMENT = 'production';
		process.env.RAILWAY_REGION = 'us-west1';

		const railway = await cloudMetadataProbe.run({
			request: new Request('https://example.up.railway.app')
		});
		expect(railway.platform).toBe('Railway Cloud Container');
		expect(railway.region).toBe('us-west1');
	});

	it('detects AWS Lambda when AWS env vars are set', async () => {
		clearPlatformEnv();
		process.env.AWS_REGION = 'eu-central-1';

		const result = await cloudMetadataProbe.run({
			request: new Request('https://example.com')
		});

		expect(result.platform).toBe('AWS Lambda / Hypervisor');
		expect(result.region).toBe('eu-central-1');
	});

	it('does not misclassify a Node.js host behind Cloudflare CDN as a CF Worker', async () => {
		clearPlatformEnv();

		const result = await cloudMetadataProbe.run({
			request: new Request('https://example.com', {
				headers: { 'cf-ray': 'abc123-FRA' }
			})
		});

		expect(result.platform).toBe('Standard V8 / Node.js Runtime');
	});

	it('detects Bun (JavaScriptCore) on Railway and standalone runtimes', async () => {
		clearPlatformEnv();
		(globalThis as { Bun?: { version: string } }).Bun = { version: '1.2.3' };

		const standalone = await cloudMetadataProbe.run({
			request: new Request('https://example.com')
		});
		expect(standalone.platform).toBe('Standard JSC / Bun Runtime');
		expect(standalone.nodeVersion).toBe('Bun v1.2.3 (JSC)');

		process.env.RAILWAY_ENVIRONMENT = 'production';
		process.env.RAILWAY_REGION = 'us-west1';

		const railway = await cloudMetadataProbe.run({
			request: new Request('https://example.up.railway.app')
		});
		expect(railway.platform).toBe('Railway Cloud Container');
		expect(railway.region).toBe('us-west1');
		expect(railway.nodeVersion).toBe('Bun v1.2.3 (JSC)');
	});
});
