import { describe, expect, it } from 'vitest';
import { HEAD } from './+server';

describe('HEAD /api/diagnostics', () => {
	it('returns 204 No Content with no-store cache headers', async () => {
		const response = await HEAD({} as Parameters<typeof HEAD>[0]);

		expect(response.status).toBe(204);
		expect(response.body).toBeNull();
		expect(response.headers.get('Cache-Control')).toBe('no-store, no-cache, must-revalidate');
	});
});
