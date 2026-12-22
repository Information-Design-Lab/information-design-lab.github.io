<script>
	const { src, titolo, copertura = null, sfondo = null } = $props();
	let video = $state(null);
	let avviato = $state(false);
	let pronto = $state(false);

	export function avvia() {
		avviato = true;
		if (!copertura) video.currentTime = 0;
		video.play();
		video.focus({ preventScroll: true });
	}

	// In a strip of images, a video stops when it is scrolled away.
	$effect(() => {
		const vista = new IntersectionObserver(
			([e]) => {
				if (!e.isIntersecting && !document.fullscreenElement) video?.pause();
			},
			{ root: video.closest('.striscia'), threshold: 0.2 }
		);
		vista.observe(video);
		return () => vista.disconnect();
	});
</script>

<!-- The background shows while the video's own frame is loading. -->
<div
	class="cornice"
	style:background-image={sfondo && !copertura && !pronto ? `url("${sfondo.src}")` : null}
>
	<!-- Without a cover image, "#t" makes the browser show a frame of the video as its cover. -->
	<!-- svelte-ignore a11y_media_has_caption -->
	<video
		bind:this={video}
		class:coperto={copertura && !avviato}
		src={copertura ? src : `${src}#t=2`}
		poster={copertura?.src}
		preload={copertura ? 'none' : 'metadata'}
		controls={avviato}
		playsinline
		onloadeddata={() => (pronto = true)}
		aria-label="Video del progetto {titolo}"
	></video>
	{#if !avviato}
		<button type="button" onclick={avvia}>
			<svg aria-hidden="true" width="12" height="12" viewBox="0 0 16 16" fill="currentColor"
				><path d="M3 1.5v13l11-6.500z" /></svg
			>
			Guarda il video
		</button>
	{/if}
</div>

<style>
	.cornice {
		position: relative;
		overflow: hidden;
		border-radius: var(--raggio);
		background: var(--barra) center / cover;
		aspect-ratio: 16 / 9;
	}
	video {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	.coperto {
		object-fit: cover;
	}
	button {
		position: absolute;
		top: 50%;
		left: 50%;
		display: inline-flex;
		align-items: center;
		gap: 10px;
		min-height: 44px;
		padding: 0 20px;
		border: 0;
		border-radius: 99px;
		background: rgba(37, 33, 30, 0.72);
		backdrop-filter: blur(18px);
		color: var(--testo);
		white-space: nowrap;
		translate: -50% -50%;
		transition: background-color 0.15s;
	}
	button:hover {
		background: var(--barra-attiva);
	}
</style>
