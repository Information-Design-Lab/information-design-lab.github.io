<script>
	// The larger view of a project's images. The strip scrolls natively, so it
	// can be swiped on a phone and moved with the arrow keys or buttons elsewhere.
	import Finestra from './Finestra.svelte';

	const { immagini } = $props();
	let finestra;
	let striscia;
	let indice = $state(0);
	let aperto = $state(false);

	const vai = (i, behavior = 'smooth') =>
		striscia.scrollTo({ left: i * striscia.clientWidth, behavior });

	export function apri(immagine) {
		aperto = true;
		indice = Math.max(0, immagini.indexOf(immagine));
		finestra.apri();
		requestAnimationFrame(() => vai(indice, 'instant'));
	}

	function passo(delta) {
		const i = Math.min(immagini.length - 1, Math.max(0, indice + delta));
		const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
		vai(i, fermo ? 'instant' : 'smooth');
	}

	function tasti(e) {
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
		e.preventDefault();
		passo(e.key === 'ArrowLeft' ? -1 : 1);
	}
</script>

<Finestra
	bind:this={finestra}
	titolo="Immagini del progetto"
	onkeydown={tasti}
	onchiudi={() => (aperto = false)}
>
	{#snippet barra()}
		<span aria-live="polite">{indice + 1} di {immagini.length}</span>
		<button type="button" class="pillola" onclick={() => passo(-1)} disabled={indice === 0}
			>Precedente</button
		>
		<button
			type="button"
			class="pillola"
			onclick={() => passo(1)}
			disabled={indice === immagini.length - 1}>Successiva</button
		>
	{/snippet}
	<div
		class="striscia"
		bind:this={striscia}
		onscroll={() => (indice = Math.round(striscia.scrollLeft / striscia.clientWidth))}
	>
		{#if aperto}
			{#each immagini as img}
				<div class="foto">
					<img
						src={img.src}
						srcset={img.srcset}
						sizes="100vw"
						alt={img.alt}
						loading="lazy"
						style:--r={img.w / img.h}
					/>
				</div>
			{/each}
		{/if}
	</div>
</Finestra>

<style>
	.striscia {
		display: flex;
		flex: 1;
		min-height: 0;
		overflow: auto hidden;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	.foto {
		display: grid;
		flex: 0 0 100%;
		place-items: center;
		container-type: size;
		padding: 0 24px 24px;
		scroll-snap-align: start;
		scroll-snap-stop: always;
	}
	/* Only as large as the picture shows, so that a click beside it closes the window. */
	img {
		width: min(100cqw, calc(100cqh * var(--r)));
		aspect-ratio: var(--r);
	}
	@media (max-width: 640px) {
		.foto {
			padding: 0 0 16px;
		}
	}
</style>
