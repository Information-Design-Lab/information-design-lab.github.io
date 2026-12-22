<script>
	/**
	 * A still picture that opens the project's video larger, over the page. The video
	 * loads only when it is played; closing pauses it, and playing goes on from there.
	 */
	import Finestra from './Finestra.svelte';
	import Immagine from './Immagine.svelte';

	const { src, titolo, copertura = null } = $props();

	let finestra;
	let video;
	let rapporto = $state(16 / 9);

	function avvia() {
		finestra.apri();
		video.play().catch(() => {});
		video.focus({ preventScroll: true });
	}
	function misura() {
		if (video.videoWidth) rapporto = video.videoWidth / video.videoHeight;
	}
</script>

<div class="cornice">
	<button type="button" onclick={avvia}>
		{#if copertura}
			<Immagine immagine={copertura} alt="" sizes="(max-width: 1000px) 110vw, 75vw" eager />
		{/if}
		<span class="etichetta">
			<svg aria-hidden="true" width="12" height="12" viewBox="0 0 16 16" fill="currentColor"
				><path d="M3 1.5v13l11-6.500z" /></svg
			>
			Guarda il video
		</span>
	</button>
</div>

<Finestra bind:this={finestra} titolo="Video del progetto {titolo}" onchiudi={() => video.pause()}>
	{#snippet barra()}<span>{titolo}</span>{/snippet}
	<div class="schermo">
		<!-- With `playsinline` iPhones play it here, not in their own player. -->
		<!-- svelte-ignore a11y_media_has_caption -->
		<video
			bind:this={video}
			{src}
			style:--r={rapporto}
			preload="none"
			controls
			playsinline
			onloadedmetadata={misura}
			aria-label="Video del progetto {titolo}"
		></video>
	</div>
</Finestra>

<style>
	.cornice {
		position: relative;
		width: 100%;
		overflow: hidden;
		border-radius: var(--raggio);
		background: var(--barra);
		aspect-ratio: 16 / 9;
	}
	.schermo {
		display: grid;
		flex: 1;
		place-items: center;
		min-height: 0;
		padding: 0 var(--margine) var(--margine);
	}
	/* As large as the window allows, below the bar, in the video's own proportions. */
	video {
		display: block;
		width: min(100%, calc((100dvh - 64px - 2 * var(--margine)) * var(--r)));
		aspect-ratio: var(--r);
		border-radius: calc(var(--raggio) / 2.5);
		background: var(--barra);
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
