<script>
	/**
	 * A video behind a still picture. It loads only when it is played, full screen;
	 * leaving the full screen brings the picture back, and playing goes on from there.
	 */
	import { tick } from 'svelte';
	import Immagine from './Immagine.svelte';

	const { src, titolo, copertura = null } = $props();

	let video;
	let pulsante = $state(null);
	let avviato = $state(false);

	function avvia() {
		avviato = true;
		video.play().catch(() => {});
		// iPhones have no full screen for elements: without `playsinline`, playing a video
		// opens their own player. Where the full screen is refused, it plays in its place.
		try {
			(video.requestFullscreen ?? video.webkitRequestFullscreen)?.call(video)?.catch(() => {});
		} catch {
			// Refused.
		}
		video.focus({ preventScroll: true });
	}

	async function torna() {
		if ((document.fullscreenElement ?? document.webkitFullscreenElement) === video) return;
		video.pause();
		avviato = false;
		await tick();
		pulsante?.focus({ preventScroll: true });
	}

	$effect(() => {
		const eventi = ['fullscreenchange', 'webkitfullscreenchange', 'webkitendfullscreen'];
		for (const e of eventi) video.addEventListener(e, torna);
		// In a strip of images, a video that plays in its place stops when it is scrolled away.
		const vista = new IntersectionObserver(
			([e]) => {
				if (!e.isIntersecting && !document.fullscreenElement) video.pause();
			},
			{ root: video.closest('.striscia'), threshold: 0.2 }
		);
		vista.observe(video);
		return () => {
			for (const e of eventi) video.removeEventListener(e, torna);
			vista.disconnect();
		};
	});
</script>

<div class="cornice">
	<!-- svelte-ignore a11y_media_has_caption -->
	<video
		bind:this={video}
		{src}
		preload="none"
		controls={avviato}
		tabindex={avviato ? 0 : -1}
		aria-label="Video del progetto {titolo}"
	></video>
	{#if !avviato}
		<button type="button" bind:this={pulsante} onclick={avvia}>
			{#if copertura}
				<Immagine immagine={copertura} alt="" sizes="(max-width: 1000px) 90vw, 75vw" eager />
			{/if}
			<span class="etichetta">
				<svg aria-hidden="true" width="12" height="12" viewBox="0 0 16 16" fill="currentColor"
					><path d="M3 1.5v13l11-6.500z" /></svg
				>
				Guarda il video
			</span>
		</button>
	{/if}
</div>

<style>
	.cornice {
		position: relative;
		width: 100%;
		overflow: hidden;
		border-radius: var(--raggio);
		background: var(--barra);
		aspect-ratio: 16 / 9;
	}
	video {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	button {
		position: absolute;
		inset: 0;
		padding: 0;
		border: 0;
		border-radius: inherit;
		background: var(--barra);
	}
	button:focus-visible {
		outline-offset: -4px;
	}
	button :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		border-radius: inherit;
		object-fit: cover;
	}
	.etichetta {
		position: absolute;
		top: 50%;
		left: 50%;
		display: inline-flex;
		align-items: center;
		gap: 10px;
		min-height: 44px;
		padding: 0 20px;
		border-radius: 99px;
		background: rgba(37, 33, 30, 0.78);
		backdrop-filter: blur(18px);
		color: var(--testo);
		white-space: nowrap;
		translate: -50% -50%;
		transition: background-color 0.15s;
	}
	button:hover .etichetta {
		background: var(--barra-attiva);
	}
</style>
