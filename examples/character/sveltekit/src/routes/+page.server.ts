import { env } from '$env/dynamic/private';
import { fail } from '@sveltejs/kit';
import { randomBytes, timingSafeEqual, createHash } from 'node:crypto';
import type { Actions, PageServerLoad } from './$types';
import { hasAccess, ticket } from '$lib/server/access';

export const load: PageServerLoad = ({ cookies }) => ({
	projects: [env.PROJECT_ID, env.SECOND_PROJECT_ID].filter((p): p is string => !!p),
	characterId: env.CHARACTER_ID ?? '',
	authorised: hasAccess(cookies)
});

export const actions: Actions = {
	default: async ({ request, cookies, url }) => {
		const secret = env.DEMO_PASSWORD;
		const hash = (s: string) => createHash('sha256').update(s).digest();
		const password = (await request.formData()).get('password');
		if (!secret || typeof password !== 'string' || !timingSafeEqual(hash(password), hash(secret)))
			return fail(403, {message:'Check your demo password and server configuration.'});
		const value = Date.now() + '.' + randomBytes(16).toString('hex');
		cookies.set('character-demo', value + '.' + ticket(value), {
			path:'/', httpOnly:true, secure:url.protocol === 'https:', sameSite:'strict', maxAge:900
		});
		return {message:'Signed in for 15 minutes.'};
	}
};
