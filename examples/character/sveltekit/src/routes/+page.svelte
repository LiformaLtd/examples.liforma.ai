<script lang="ts">
	import { onDestroy, untrack } from 'svelte';
	import { Character } from '@liforma/client';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	let projectId = $state(untrack(() => data.projects[0]));
	let server = $state(untrack(() => data.authorised));
	let stage = $state<HTMLDivElement>();
	let speaker = $state.raw<Character>();
	let text = $state('Hello! I can speak your text or follow your recording.');
	let clip = $state<File>();
	let started = $state(false);
	let busy = $state(false);
	let failure = $state('');
	let context: AudioContext | undefined;
	let track: MediaStreamTrack | undefined;

	function stopAudio() {
		if (track?.readyState === 'live') {
			track.stop();
			// Calling stop() ourselves does not emit the event a remote track would send.
			track.dispatchEvent(new Event('ended'));
		}
		track = undefined;
		void context?.close();
		context = undefined;
	}
	function close() {
		stopAudio();
		speaker?.destroy();
		speaker = undefined;
		started = busy = false;
	}
	onDestroy(close);
	async function start() {
		failure = '';
		try {
			const handle = await Character.create({projectId, characterId:data.characterId,
				...(server ? {sessionEndpoint:'/api/character'} : {})});
			speaker = handle;
			handle.on('started', () => { if (speaker === handle) started = true; });
			if (!stage) throw new Error('The Character container is unavailable.');
			await handle.attach({container:stage, fit:'medium'});
		} catch (cause) {
			close();
			failure = cause instanceof Error ? cause.message : 'Could not load the Character.';
		}
	}
	async function play(mode:'text'|'file'|'stream') {
		const handle = speaker;
		if (!handle) return;
		busy = true;
		failure = '';
		try {
			if (mode === 'text') await handle.speak(text);
			else if (clip && mode === 'file') await handle.play({data:clip,encoding:clip.type || 'audio/wav'});
			else if (clip) {
				// Simulate an incoming speech track without requesting microphone access.
				const audio = new AudioContext();
				context = audio;
				await audio.resume();
				const buffer = await audio.decodeAudioData(await clip.arrayBuffer());
				if (audio !== context) return;
				const output = audio.createMediaStreamDestination();
				const source = audio.createBufferSource();
				source.buffer = buffer;
				source.connect(output);
				const stream = output.stream.getAudioTracks()[0];
				track = stream;
				source.onended = () => { if (stream === track) stopAudio(); };
				const finished = handle.play(stream);
				source.start(audio.currentTime + 0.15);
				await finished;
			}
		} catch (cause) {
			if (handle === speaker) failure = cause instanceof Error ? cause.message : 'Playback failed.';
		} finally {
			if (handle === speaker) { stopAudio(); busy = false; }
		}
	}
</script>
<svelte:head><title>Animate a Character · Liforma</title></svelte:head>
<main>
	<h1>Animate a Character</h1>
	{#if !projectId || !data.characterId}
		<p>Set PROJECT_ID and CHARACTER_ID in the server environment and restart.</p>
	{:else}
		<fieldset disabled={!!speaker}>
			<label>Project <select bind:value={projectId}>
				{#each data.projects as id (id)}<option value={id}>{id}</option>{/each}
			</select></label>
			<label><input type="checkbox" bind:checked={server}/> Server authentication</label>
		</fieldset>
		{#if server && !data.authorised}
			<form method="POST">
				<label>Demo password <input required type="password" name="password" autocomplete="current-password"/></label>
				<button>Sign in</button>
				{#if form}<p>{form.message}</p>{/if}
			</form>
		{:else if !speaker}
			<button onclick={start}>Load character</button>
		{:else}
			<button onclick={close}>Close session</button>
			{#if !started}<p>Press Start when the player appears.</p>{/if}
		{/if}
		{#if failure}<p role="alert">{failure}</p>{/if}
		<div class="stage" bind:this={stage}></div>
		<fieldset disabled={!started || busy}>
			<label>Text <textarea bind:value={text}></textarea></label>
			<button disabled={!text.trim()} onclick={() => play('text')}>Speak</button>
			<label>Recording <input type="file" accept="audio/*" onchange={e => clip=e.currentTarget.files?.[0]} /></label>
			<button disabled={!clip} onclick={() => play('file')}>Play file</button>
			<button disabled={!clip} onclick={() => play('stream')}>Stream audio track</button>
		</fieldset>
		{#if busy}<button onclick={() => {stopAudio(); void speaker?.interrupt();}}>Interrupt</button>{/if}
	{/if}
</main>
<style>
	main {max-width:40rem;margin:auto;padding:1rem;font:1rem/1.5 system-ui;color:#183143}
	.stage {height:clamp(16rem,44vh,32rem);background:#eef4f6;border-radius:1rem;overflow:hidden}
	fieldset,form {display:flex;align-items:center;gap:.8rem;flex-wrap:wrap;padding:1rem 0;border:0;min-width:0}
	input,select,textarea,button {font:inherit;max-width:100%}
	textarea,label {width:100%;box-sizing:border-box}
	button {border:0;border-radius:.5rem;padding:.6rem 1rem;color:white;background:#16584d;margin-bottom:.5rem}
	button:disabled {opacity:.5}
	[role=alert] {color:#9c2818}
</style>
