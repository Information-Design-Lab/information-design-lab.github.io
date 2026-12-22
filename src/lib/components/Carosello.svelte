<script>
	/**
	 * The images and videos of a project in a strip that scrolls sideways: by swipe,
	 * with the buttons or with the arrow keys. The next one always shows at the edge.
	 * `diapositive`: { immagine } or { video, copertura }, each with its `modulo`
	 * and the name of the `parte` of the project it belongs to.
	 */
	import { onMount } from 'svelte';
	import Foto from './Foto.svelte';
	import Ingrandimento from './Ingrandimento.svelte';
	import Video from './Video.svelte';

	const { diapositive, immagini, titolo } = $props();

	// Videos are all close to 16:9.
	const proporzioni = ({ immagine }) => (immagine ? immagine.w / immagine.h : 16 / 9);
	const parti = $derived([...new Set(diapositive.map((d) => d.parte))]);

	let striscia;
	let ingrandimento;
	let indice = $state(0);
	let scorre = $state(true);
	// Where a scroll started by a button is going, to count quick clicks right.
	let verso = null;
	let fermata;

	const fine = () => striscia.scrollWidth - striscia.clientWidth;
	const inizi = () =>
		[...striscia.children].map((e) =>
			Math.min(e.offsetLeft - striscia.children[0].offsetLeft, fine())
		);

	function misura() {
		scorre = fine() > 2;
		const x = striscia.scrollLeft;
		if (scorre && x >= fine() - 2) indice = diapositive.length - 1;
		else
			indice = Math.max(
				0,
				inizi().findLastIndex((i) => i <= x + 40)
			);
		clearTimeout(fermata);
		fermata = setTimeout(() => (verso = null), 150);
	}
	onMount(() => {
		misura();
		return () => clearTimeout(fermata);
	});

	function vai(x) {
		if (x === undefined) return;
		verso = x;
		const fermo = matchMedia('(prefers-reduced-motion: reduce)').matches;
		striscia.scrollTo({ left: x, behavior: fermo ? 'instant' : 'smooth' });
	}
	function passo(delta) {
		const x = verso ?? striscia.scrollLeft;
		vai(delta > 0 ? inizi().find((i) => i > x + 2) : inizi().findLast((i) => i < x - 2));
	}
	function tasti(e) {
		if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
		if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
		if (e.target.closest?.('video, dialog, header') || document.querySelector('dialog[open]'))
			return;
		e.preventDefault();
		passo(e.key === 'ArrowLeft' ? -1 : 1);
	}
</script>

<svelte:window onkeydown={tasti} onresize={misura} />

<section
	aria-label="Immagini e video del progetto"
	style:--prima={Math.max(16 / 9, proporzioni(diapositive[0]))}
>
	<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
	<div
		class="striscia"
		role="group"
		aria-label="Galleria"
		tabindex="0"
		bind:this={striscia}
		onscroll={misura}
	>
		{#each diapositive as { immagine, video: src, copertura, modulo }, i (immagine?.src ?? src)}
			<div
				class="diapositiva"
				class:schermata={modulo === 'data'}
				style:--r={proporzioni({ immagine })}
			>
				{#if immagine}
					<button
						type="button"
						aria-label="Ingrandisci: {immagine.alt}"
						onclick={() => ingrandimento.apri(immagine)}
					>
						<Foto
							{immagine}
							rapporto="auto"
							sizes="(max-width: 1000px) 90vw, 75vw"
							eager={i < 2}
							etichetta="Ingrandisci"
						/>
					</button>
				{:else}
					<Video {src} {copertura} {titolo} />
				{/if}
			</div>
		{/each}
	</div>

	{#if scorre && diapositive.length > 1}
		<div class="comandi">
			{#if parti.length > 1}
				{#each parti as parte}
					{@const attivo = diapositive[indice].parte === parte}
					<button
						type="button"
						class="pillola parte"
						class:chiara={attivo}
						aria-pressed={attivo}
						onclick={() => vai(inizi()[diapositive.findIndex((d) => d.parte === parte)])}
					>
						{parte}
					</button>
				{/each}
			{/if}
			<span class="conto">{indice + 1} di {diapositive.length}</span>
			<button
				type="button"
				class="pillola freccia"
				aria-label="Immagine precedente"
				disabled={indice === 0}
				onclick={() => passo(-1)}
			>
				<svg aria-hidden="true" width="7" height="10" viewBox="0 0 7 10" fill="currentColor"
					><path d="M7 0v10L0 5z" /></svg
				>
			</button>
			<button
				type="button"
				class="pillola freccia"
				aria-label="Immagine successiva"
				disabled={indice === diapositive.length - 1}
				onclick={() => passo(1)}
			>
				<svg aria-hidden="true" width="7" height="10" viewBox="0 0 7 10" fill="currentColor"
					><path d="M0 0v10l7-5z" /></svg
				>
			</button>
		</div>
	{/if}
</section>

<Ingrandimento bind:this={ingrandimento} {immagini} />

<style>
	section {
		/* All the pictures are as high as this, and as wide as they need. */
		--alta: clamp(260px, calc(100dvh - 250px), 900px);
		--larga: calc(100vw - 140px);
		/* The strip goes from one edge of the screen to the other. */
		margin-inline: calc(var(--margine) * -1);
	}
	.striscia {
		display: flex;
		gap: var(--spazio);
		height: var(--alta);
		overflow: auto hidden;
		overscroll-behavior-x: contain;
		scroll-snap-type: x mandatory;
		scroll-padding-inline: var(--margine);
		padding-inline: var(--margine);
		scrollbar-width: none;
	}
	.striscia::-webkit-scrollbar {
		display: none;
	}
	.striscia:focus-visible {
		outline-offset: -2px;
	}
	.diapositiva {
		--raggio-foto: var(--raggio);
		flex: none;
		width: min(calc(var(--alta) * var(--r)), var(--larga));
		height: var(--alta);
		scroll-snap-align: start;
	}
	/* Screens are always whole: where they are too wide, they get lower. */
	.schermata {
		--raggio-foto: calc(var(--raggio) / 2.5);
		align-self: center;
		height: auto;
		aspect-ratio: var(--r);
	}
	.diapositiva > button {
		display: block;
		width: 100%;
		height: 100%;
		padding: 0;
		border: 0;
		border-radius: var(--raggio-foto);
		background: none;
		cursor: zoom-in;
		-webkit-tap-highlight-color: transparent;
	}
	.diapositiva > button:focus-visible {
		outline-offset: -4px;
	}
	.diapositiva > button > :global(.foto),
	.diapositiva > :global(.cornice) {
		height: 100%;
		border-radius: var(--raggio-foto);
	}
	.comandi {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: flex-end;
		gap: 6px;
		padding: var(--spazio) var(--margine) 0;
	}
	.comandi button {
		width: auto;
	}
	.conto {
		margin-inline: auto 12px;
		padding-left: var(--lato);
		color: var(--spento);
		font-variant-numeric: tabular-nums;
	}
	.comandi .freccia {
		justify-content: center;
		width: 64px;
	}
	.freccia:disabled {
		opacity: 0.4;
	}
	.freccia:disabled:hover {
		background: var(--barra);
	}
	/* On small screens everything has the same height and its own proportions. The first
	   one is whole and leaves room for a bit of the second. */
	@media (max-width: 1000px) {
		section {
			/* `svh` doesn't change while a phone's bars hide. */
			--alta: min(86vw / var(--prima), max(180px, 100svh - 240px));
		}
		.diapositiva {
			width: calc(var(--alta) * var(--r));
		}
		.schermata {
			height: var(--alta);
			aspect-ratio: auto;
		}
	}
	@media (max-width: 640px) {
		.comandi .parte {
			flex: 1;
			justify-content: center;
			padding-inline: 10px;
			white-space: nowrap;
		}
		/* The parts are on a row of their own, above the counter. */
		.parte ~ .conto {
			flex-basis: calc(100% - 160px);
		}
	}
</style>
