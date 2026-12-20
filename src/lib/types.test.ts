import { describe, expect, it } from 'vitest';
import { diagnosticStreamChunkSchema, networkInfoSchema, networkJitterSchema } from './types';

describe('telemetry Zod schemas', () => {
	it('validates diagnostic stream chunks', () => {
		const valid = diagnosticStreamChunkSchema.safeParse({
			type: 'memory',
			data: { MaxSafeWasmAllocationMb: 16 }
		});
		expect(valid.success).toBe(true);

		const invalid = diagnosticStreamChunkSchema.safeParse({
			type: 'memory',
			data: { MaxSafeWasmAllocationMb: '16' }
		});
		expect(invalid.success).toBe(false);
	});

	it('accepts Unreachable in networkJitterSchema', () => {
		const result = networkJitterSchema.safeParse({
			pingJitterMs: -1,
			minPingMs: -1,
			maxPingMs: -1,
			packetStability: 'Unreachable'
		});
		expect(result.success).toBe(true);
	});

	it('accepts -1 unsupported sentinel values in networkInfoSchema', () => {
		const result = networkInfoSchema.safeParse({
			effectiveType: 'Unsupported API',
			downlinkMb: -1,
			rttMs: -1,
			saveData: false
		});
		expect(result.success).toBe(true);
	});
});
