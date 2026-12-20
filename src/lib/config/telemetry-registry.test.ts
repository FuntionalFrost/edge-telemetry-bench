import { describe, expect, it } from 'vitest';
import {
	DOMAIN_FILTERS,
	STANDARD_VECTORS,
	formatBytesKb,
	formatClockPrecision,
	formatGpuRenderer,
	formatSubMs,
	formatUptime,
	getJitterStabilityClass
} from './telemetry-registry';

describe('telemetry-registry formatters', () => {
	it('formats ANGLE GPU renderer strings without breaking on (TM) or duplicating vendor', () => {
		expect(
			formatGpuRenderer(
				'ANGLE (AMD, AMD Radeon (TM) Graphics (0x0000164E) Direct3D11 vs_5_0 ps_5_0, D3D11)'
			)
		).toBe('AMD Radeon (TM) Graphics');

		expect(
			formatGpuRenderer(
				'ANGLE (NVIDIA, NVIDIA GeForce RTX 4080 (0x00002704) Direct3D11 vs_5_0 ps_5_0, D3D11)'
			)
		).toBe('NVIDIA GeForce RTX 4080');

		expect(formatGpuRenderer('')).toBe('Unknown');
		expect(formatGpuRenderer('Apple M3 Pro GPU')).toBe('Apple M3 Pro GPU');
		expect(formatGpuRenderer('A'.repeat(40))).toBe(`${'A'.repeat(26)}…`);
	});

	it('formats uptime, bytes, sub-ms, and clock precision accurately', () => {
		expect(formatUptime(420.34)).toBe('420.3 ms');
		expect(formatUptime(1500)).toBe('1.50 s');

		expect(formatBytesKb(512)).toBe('512.0 KB');
		expect(formatBytesKb(2048)).toBe('2.00 MB');

		expect(formatSubMs(0)).toBe('0.00 ms');
		expect(formatSubMs(0.005)).toBe('5.0 µs (<0.01 ms)');
		expect(formatSubMs(1.234)).toBe('1.23 ms');

		expect(formatClockPrecision(0.000296)).toBe('0.00030 ms (296 ns)');
		expect(formatClockPrecision(0.1)).toBe('0.1000 ms');
	});

	it('maps jitter stability ratings including Unreachable', () => {
		expect(getJitterStabilityClass('Ultra Stable')).toContain('emerald');
		expect(getJitterStabilityClass('Moderate Variance')).toContain('amber');
		expect(getJitterStabilityClass('High Jitter')).toContain('rose');
		expect(getJitterStabilityClass('Unreachable')).toContain('rose');
	});

	it('keeps DOMAIN_FILTERS counts consistent with STANDARD_VECTORS', () => {
		const all = DOMAIN_FILTERS.find((d) => d.id === 'all');
		expect(all?.count).toBe(STANDARD_VECTORS.length + 1);
		expect(all?.count).toBe(27);
	});
});
