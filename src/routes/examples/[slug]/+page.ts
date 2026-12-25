import { error } from '@sveltejs/kit';
import { getExample } from '#lib/examples.ts';
import type { PageLoad } from './$types';

export const load: PageLoad = ({ params }) => {
	const example = getExample(params.slug);
	if (!example) {
		error(404, 'Example not found');
	}
	return { example };
};
