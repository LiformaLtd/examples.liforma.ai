import { env } from '$env/dynamic/private';
import { createHmac, timingSafeEqual } from 'node:crypto';
import type { Cookies } from '@sveltejs/kit';

export function ticket(value:string) {
	if (!env.DEMO_PASSWORD) throw new Error('Set DEMO_PASSWORD first.');
	return createHmac('sha256', env.DEMO_PASSWORD).update(value).digest('hex');
}

export function hasAccess(cookies:Cookies) {
	const [issued, nonce, signature] = (cookies.get('character-demo') ?? '').split('.');
	const age = Date.now() - Number(issued);
	if (!env.DEMO_PASSWORD || !Number.isFinite(age) || age < 0 || age >= 900000 ||
		!nonce || !signature || !/^[a-f0-9]{64}$/.test(signature)) return false;
	return timingSafeEqual(Buffer.from(signature), Buffer.from(ticket(issued + '.' + nonce)));
}
