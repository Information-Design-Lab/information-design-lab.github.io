<script>
	import { base } from '$app/paths';
	import { NOMI_MODULI } from '$lib/moduli';
	import Etichetta from './Etichetta.svelte';
	import Immagine from './Immagine.svelte';

	const { progetto, livello = 'h3' } = $props();
</script>

<a class="scheda" href="{base}{progetto.percorso}">
	<div class="foto">
		<Immagine
			immagine={progetto.copertina}
			alt=""
			sizes="(max-width: 640px) 132px, (max-width: 900px) 50vw, 25vw"
		/>
	</div>
	<div class="info">
		<svelte:element this={livello} class="titolo">{progetto.titolo}</svelte:element>
		{#if progetto.studenti.length}
			<p class="studenti">{progetto.studenti.join(', ')}</p>
		{/if}
		<p class="dettagli">
			{[progetto.tipologia, progetto.anno].filter(Boolean).join(', ')}
		</p>
		<div class="etichette">
			{#each progetto.moduli as modulo}
				<Etichetta testo={NOMI_MODULI[modulo]} />
			{/each}
		</div>
		{#if progetto.archivio}
			<div class="archivio"><Etichetta testo={progetto.archivio.nome} neutra /></div>
		{/if}
	</div>
</a>

<style>
	.scheda {
		display: flex;
		flex-direction: column;
		gap: 12px;
		color: #fff;
		text-decoration: none;
	}
	.foto {
		overflow: hidden;
		background: #161616;
		aspect-ratio: 3 / 2;
	}
	.foto :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.info {
		display: grid;
		grid-template-columns: minmax(0, 1fr) auto;
		grid-template-areas: 'titolo etichette' 'studenti studenti' 'dettagli dettagli' 'archivio archivio';
		align-items: start;
		gap: 0 16px;
		min-width: 0;
	}
	.studenti {
		grid-area: studenti;
	}
	.dettagli {
		grid-area: dettagli;
	}
	.archivio {
		grid-area: archivio;
		margin-top: 10px;
	}
	p {
		margin: 0;
		font-size: 16px;
		line-height: 1.4;
	}
	.studenti,
	.dettagli {
		margin-top: 6px;
	}
	.titolo {
		grid-area: titolo;
		margin: 0;
		font-size: 21px;
		font-weight: 500;
		line-height: 1.2;
		letter-spacing: -0.01em;
		text-wrap: pretty;
		overflow-wrap: anywhere;
		transition:
			filter 0.3s,
			color 0.3s;
	}
	.scheda:hover .titolo {
		color: var(--corso);
		filter: blur(1.5px);
	}
	.info .dettagli {
		font-size: 14px;
		color: #ababab;
	}
	.etichette {
		display: flex;
		flex-wrap: wrap;
		grid-area: etichette;
		gap: 8px;
	}
	@media (max-width: 640px) {
		.scheda {
			display: grid;
			grid-template-columns: 132px minmax(0, 1fr);
			gap: 14px;
			align-items: start;
		}
		.scheda .info {
			grid-template-columns: minmax(0, 1fr);
			grid-template-areas: 'titolo' 'studenti' 'dettagli' 'etichette' 'archivio';
		}
		.scheda .foto {
			aspect-ratio: 4 / 3;
		}
		.etichette {
			margin-top: 8px;
		}
		.scheda .archivio {
			margin-top: 6px;
		}
		.scheda .titolo {
			font-size: 17px;
		}
		.scheda .studenti {
			font-size: 15px;
			line-height: 1.3;
		}
		.scheda .dettagli {
			font-size: 13px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.titolo {
			transition: none;
		}
	}
</style>
