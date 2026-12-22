<script>
	import { base } from '$app/paths';
	import { NOMI_MODULI } from '$lib/moduli';
	import Foto from './Foto.svelte';

	const { progetto, livello = 'h3', eager = false } = $props();

	const dettagli = $derived([
		progetto.tipologia,
		...progetto.moduli.map((m) => NOMI_MODULI[m]),
		progetto.corso ? null : progetto.archivio?.nome
	]);
</script>

<a href="{base}{progetto.percorso}">
	<Foto
		immagine={progetto.copertina}
		alt=""
		etichetta={progetto.titolo}
		sizes="(max-width: 1000px) 75vw, 38vw"
		{eager}
	/>
	<div class="info">
		<svelte:element this={livello} class="titolo">{progetto.titolo}</svelte:element>
		{#if progetto.studenti.length}<p>{progetto.studenti.join(', ')}</p>{/if}
		<p class="spento">{dettagli.filter(Boolean).join(', ')}</p>
		<!-- Outside its course's page the card says which course it is from. -->
		{#if progetto.corso}<p class="spento">{progetto.corso.titolo}, {progetto.anno}</p>{/if}
	</div>
</a>

<style>
	a,
	a:hover {
		color: inherit;
		text-decoration: none;
	}
	a:focus-visible {
		border-radius: var(--raggio);
	}
	.info {
		padding: 10px var(--lato) 22px;
	}
	.titolo {
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	p {
		margin: 0;
	}
	@media (max-width: 640px) {
		.info {
			padding: 8px 8px 18px;
		}
	}
</style>
