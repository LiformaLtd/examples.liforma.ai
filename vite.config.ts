import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import Icons from 'unplugin-icons/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	plugins: [
		sveltekit({ adapter: adapter({ runtime: 'nodejs22.x' }) }),
		Icons({ compiler: 'svelte' })
	],
	server: {
		port: 4000,
		strictPort: true
	},
	preview: {
		port: 4000,
		strictPort: true
	}
});
