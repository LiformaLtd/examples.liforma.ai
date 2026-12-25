import { env } from '$env/dynamic/private';
import { error } from '@sveltejs/kit';
import { hasAccess } from '$lib/server/access';
import type { RequestHandler } from './$types';

export const POST: RequestHandler = async ({request, cookies, fetch}) => {
	const {APP_ORIGIN, LIFORMA_API_KEY, LIFORMA_API_URL, CHARACTER_ID, PROJECT_ID, SECOND_PROJECT_ID} = env;
	if (!APP_ORIGIN || !LIFORMA_API_KEY || !LIFORMA_API_URL || !CHARACTER_ID || !PROJECT_ID)
		error(503,'Configure the server environment.');
	if (request.headers.get('origin') !== APP_ORIGIN || !hasAccess(cookies)) error(403,'Sign in to run this demo.');
	const input = await request.json();
	if (input?.characterId !== CHARACTER_ID || !input.projectId ||
		![PROJECT_ID,SECOND_PROJECT_ID].includes(input.projectId)) error(403,'Unknown target.');
	const response = await fetch(new URL('/v1/sessions', LIFORMA_API_URL), {
		method:'POST', redirect:'error', credentials:'omit',
		headers:{ Authorization:'Bearer ' + LIFORMA_API_KEY, 'Content-Type':'application/json',
			'Idempotency-Key': crypto.randomUUID() },
		body:JSON.stringify({projectId:input.projectId,characterId:CHARACTER_ID,integrationOrigin:APP_ORIGIN})
	});
	return new Response(response.body,{status:response.status,headers:{
		'Content-Type':'application/json', 'Cache-Control':'private, no-store'
	}});
};
