<script>
	import { base } from '$app/paths';
	import { NOMI_MODULI } from '$lib/moduli';
	import Foto from './Foto.svelte';

	// `essenziale` leaves out the students and the kind of project.
	const { progetto, livello = 'h3', essenziale = false, eager = false } = $props();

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
		<div class="testa">
			<svelte:element this={livello} class="titolo">{progetto.titolo}</svelte:element>
			{#if progetto.corso}<span>{progetto.anno}</span>{/if}
		</div>
		<!-- Outside its course's page the card says which course it is from. -->
		{#if progetto.corso}<p>{progetto.corso.titolo}</p>{/if}
		{#if !essenziale}
			{#if progetto.studenti.length}<p>{progetto.studenti.join(', ')}</p>{/if}
			<p>{dettagli.filter(Boolean).join(', ')}</p>
		{/if}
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
	.testa {
		display: flex;
		justify-content: space-between;
		gap: 12px;
	}
	.titolo {
		overflow-wrap: anywhere;
	}
	p {
		margin: 0;
		color: var(--spento);
	}
	@media (max-width: 640px) {
		.info {
			padding: 8px 8px 18px;
		}
	}
</style>
