/** Canonical copy. Run scripts/sync-embed-examples.mjs in the meta workspace after editing. */
export const demoId = 'exp_rpinb71g';
export const examplesUrl = 'https://examples.liforma.ai/examples/basic-embed/';
export const formats = {
	html: ['HTML', 'Recommended for websites that allow JavaScript.'],
	iframe: ['iframe', 'Use this if your site allows iframes but blocks custom scripts.'],
	link: ['Embed link', 'Paste this link into Canva or another app that supports URL embeds.']
} as const;
export type ExperienceEmbedKind = keyof typeof formats;
export type PreviewMode = 'static' | 'immediate' | 'idle' | 'off';

export function experienceEmbedIframeSrc(experienceId: string): string {
	return `https://player.liforma.ai/embed?experienceId=${encodeURIComponent(experienceId)}`;
}

export function experienceEmbedIframeSnippet(experienceId: string): string {
	return `<iframe
  src="${experienceEmbedIframeSrc(experienceId)}"
  allow="microphone; autoplay; fullscreen"
  style="width: 100%; height: 480px; border: 0;"
></iframe>`;
}

export function experienceEmbedHtmlSnippet(
	experienceId: string,
	mode: PreviewMode = 'static',
	cdn = 'https://cdn.liforma.ai',
	attributes = ''
): string {
	const preview = mode === 'off' ? '' : mode === 'static' ? ' preview' : ` preview parallax="${mode}"`;
	return `<script src="${cdn}/sdk/v2/client.js"></script>
<liforma-experience experience-id="${experienceId}"${preview}${attributes}></liforma-experience>`;
}

export function experienceEmbedSnippet(
	kind: ExperienceEmbedKind,
	experienceId: string,
	shareUrl = '',
	useHostedPlayer = false,
	mode: PreviewMode = 'static'
): string {
	if (kind === 'link') return shareUrl;
	if (kind === 'iframe' || useHostedPlayer) return experienceEmbedIframeSnippet(experienceId);
	return experienceEmbedHtmlSnippet(experienceId, mode);
}

export function basicEmbed(framework: string, id = demoId): string {
	const component = `<Experience experienceId="${id}" preview />`;
	if (framework === 'sveltekit') {
		return `<script>
  import { Experience } from '@liforma/client/svelte';
</script>

${component}`;
	}
	if (framework === 'react-vite' || framework === 'nextjs') {
		return `${framework === 'nextjs' ? "'use client';\n\n" : ''}import { Experience } from '@liforma/client/react';

export function Demo() {
  return ${component};
}`;
	}
	return experienceEmbedHtmlSnippet(id);
}
