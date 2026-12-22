<script>
	const { immagine, sizes = '100vw', alt, eager = false, classe = '' } = $props();
</script>

{#if immagine}
	<img
		class={classe}
		src={immagine.src}
		srcset={immagine.srcset}
		{sizes}
		width={immagine.w}
		height={immagine.h}
		alt={alt ?? immagine.alt}
		loading={eager ? 'eager' : 'lazy'}
		decoding="async"
	/>
{/if}
