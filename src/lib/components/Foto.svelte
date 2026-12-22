<script>
	/**
	 * A rounded picture. Under the mouse it grows a little and shows a label in the
	 * middle, which only repeats what is written elsewhere or what a click does.
	 * With `intera` the picture keeps its own proportions, for screenshots.
	 */
	import Immagine from './Immagine.svelte';

	const {
		immagine,
		alt = undefined,
		etichetta,
		sizes,
		rapporto = '1',
		intera = false,
		eager = false
	} = $props();
</script>

<span class="foto" class:intera style:aspect-ratio={intera ? null : rapporto}>
	<Immagine {immagine} {alt} {sizes} {eager} />
	<span class="etichetta" aria-hidden="true">{etichetta}</span>
</span>

<style>
	.foto {
		position: relative;
		display: block;
		overflow: hidden;
		border-radius: var(--raggio);
		background: var(--barra);
	}
	/* Less round, not to cut the corners of a screen. */
	.intera {
		border-radius: calc(var(--raggio) / 2.5);
	}
	.foto :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.intera :global(img) {
		height: auto;
	}
	.etichetta {
		position: absolute;
		top: 50%;
		left: 50%;
		max-width: calc(100% - 24px);
		padding: 7px var(--lato);
		border-radius: 18px;
		background: rgba(37, 33, 30, 0.62);
		backdrop-filter: blur(18px);
		color: var(--testo);
		text-align: center;
		opacity: 0;
		translate: -50% -50%;
		scale: 0.9;
		pointer-events: none;
	}
	:global(:is(a, button):focus-visible) > .foto .etichetta {
		opacity: 1;
		scale: 1;
	}
	@media (hover: hover) {
		:global(:is(a, button):hover) > .foto .etichetta {
			opacity: 1;
			scale: 1;
		}
	}
	@media (prefers-reduced-motion: no-preference) {
		.foto :global(img) {
			transition: scale 0.4s cubic-bezier(0.2, 0, 0.2, 1);
		}
		.etichetta {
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
