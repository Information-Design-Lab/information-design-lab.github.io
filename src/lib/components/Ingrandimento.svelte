<script>
	// Full screen view of a project's images. The strip scrolls natively, so it
	// can be swiped on a phone and moved with the arrow keys or buttons elsewhere.
	const { immagini } = $props();
	let dialogo;
	let striscia;
	let indice = $state(0);
	let aperto = $state(false);

	const vai = (i, behavior = 'smooth') =>
		striscia.scrollTo({ left: i * striscia.clientWidth, behavior });

	export function apri(immagine) {
		aperto = true;
		indice = Math.max(0, immagini.indexOf(immagine));
		dialogo.showModal();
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

<!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
<dialog
	bind:this={dialogo}
	aria-label="Immagini del progetto"
	onkeydown={tasti}
	onclose={() => (aperto = false)}
>
	<div class="barra">
		<span aria-live="polite">{indice + 1} di {immagini.length}</span>
		<div>
			<button type="button" onclick={() => passo(-1)} disabled={indice === 0}>Precedente</button>
			<button type="button" onclick={() => passo(1)} disabled={indice === immagini.length - 1}
				>Successiva</button
			>
			<button type="button" onclick={() => dialogo.close()}>Chiudi</button>
		</div>
	</div>
	<div
		class="striscia"
		bind:this={striscia}
		onscroll={() => (indice = Math.round(striscia.scrollLeft / striscia.clientWidth))}
	>
		{#if aperto}
			{#each immagini as img}
				<div class="foto">
					<img src={img.src} srcset={img.srcset} sizes="100vw" alt={img.alt} loading="lazy" />
				</div>
			{/each}
		{/if}
	</div>
</dialog>

<svelte:head>
	{#if aperto}
		{@html '<style>html{overflow:hidden}</style>'}
	{/if}
</svelte:head>

<style>
	dialog {
		width: 100vw;
		height: 100dvh;
		max-width: none;
		max-height: none;
		margin: 0;
		padding: 0;
		border: 0;
		background: #000;
		color: #fff;
	}
	dialog[open] {
		display: flex;
		flex-direction: column;
	}
	.barra {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		padding: 10px 24px;
		font-size: 14px;
	}
	.barra div {
		display: flex;
		gap: 8px;
	}
	button {
		min-height: 44px;
		padding: 0 16px;
		border: 1px solid #6b6b6b;
		border-radius: 99px;
		background: none;
		color: #fff;
		font-size: 15px;
		font-weight: 500;
	}
	button:hover:not(:disabled) {
		border-color: var(--corso);
	}
	button:disabled {
		opacity: 0.4;
	}
	.striscia {
		display: flex;
		flex: 1;
		min-height: 0;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	.foto {
		flex: 0 0 100%;
		padding: 0 24px 24px;
		scroll-snap-align: start;
		scroll-snap-stop: always;
	}
	img {
		width: 100%;
		height: 100%;
		object-fit: contain;
	}
	@media (max-width: 640px) {
		.barra {
			padding: 10px 16px;
		}
		.barra button {
			padding: 0 12px;
			font-size: 14px;
		}
		.foto {
			padding: 0 0 16px;
		}
	}
</style>
