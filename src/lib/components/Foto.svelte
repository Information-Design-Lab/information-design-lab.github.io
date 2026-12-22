<script>
	/**
	 * A rounded picture. Under the mouse it grows a little and shows a label in the
	 * middle, and under it a line of plain text (`sotto`) over a darker picture. They
	 * only repeat what is written elsewhere or what a click does.
	 */
	import Immagine from './Immagine.svelte';

	const {
		immagine,
		alt = undefined,
		etichetta,
		sotto = null,
		sizes,
		rapporto = '1',
		eager = false
	} = $props();
</script>

<span class="foto" style:aspect-ratio={rapporto}>
	<Immagine {immagine} {alt} {sizes} {eager} />
	{#if sotto !== null}<span class="velo"></span>{/if}
	<span class="etichette" aria-hidden="true">
		<span class="etichetta">{etichetta}</span>
		{#if sotto}<span>{sotto}</span>{/if}
	</span>
</span>

<style>
	.foto {
		position: relative;
		display: block;
		overflow: hidden;
		border-radius: var(--raggio);
		background: var(--barra);
	}
	.foto :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	/* Dark enough to read the text over a white picture. */
	.velo {
		position: absolute;
		inset: 0;
		background: rgba(22, 20, 18, 0.68);
		opacity: 0;
	}
	.etichette {
		position: absolute;
		inset: 12px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 8px;
		color: var(--testo);
		text-align: center;
		text-wrap: balance;
		overflow-wrap: break-word;
		opacity: 0;
		scale: 0.9;
		pointer-events: none;
	}
	.etichette > span {
		max-width: 100%;
		padding-inline: var(--lato);
	}
	.etichette > .etichetta {
		padding-block: 7px;
		border-radius: 18px;
		background: rgba(37, 33, 30, 0.78);
		backdrop-filter: blur(18px);
	}
	:global(:is(a, button):focus-visible) > .foto :is(.velo, .etichette) {
		opacity: 1;
		scale: 1;
	}
	@media (hover: hover) {
		:global(:is(a, button):hover) > .foto :is(.velo, .etichette) {
			opacity: 1;
			scale: 1;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.foto :global(img) {
			transition: scale 0.4s cubic-bezier(0.2, 0, 0.2, 1);
		}
		.velo,
		.etichette {
			transition:
				opacity 0.15s,
				scale 0.2s cubic-bezier(0.2, 0, 0.2, 1);
		}
		@media (hover: hover) {
			:global(:is(a, button):hover) > .foto :global(img) {
				scale: 1.04;
			}
		}
	}
</style>
