import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { sequence } from '@sveltejs/kit/hooks';

// src/hooks.server.ts
import { createYaxaHook } from 'yaxa-svelte';
import { siteConfig } from './site.config';

const securityHeaders: Handle = async ({ event, resolve }) => {
	const response = await resolve(event);
	const headers = new Headers(response.headers);
	if (!headers.has('X-Content-Type-Options')) {
		headers.set('X-Content-Type-Options', 'nosniff');
	}
	if (!headers.has('X-Frame-Options')) {
		headers.set('X-Frame-Options', 'DENY');
	}
	if (!headers.has('Referrer-Policy')) {
		headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
	}
	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers
	});
};

export const handle = sequence(securityHeaders, createYaxaHook(siteConfig));

export const handleError: HandleServerError = ({ error, event, kind }) => {
	// Log full error server-side; SvelteKit 3 automatically sanitizes client error payloads
	console.error(`[handleError] (${kind}) on ${event.url.pathname}:`, error);
};
