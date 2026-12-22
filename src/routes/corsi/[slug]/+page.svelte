<script>
	import { afterNavigate, replaceState } from '$app/navigation';
	import { PortableText } from '@portabletext/svelte';
	import { base } from '$app/paths';
	import { CHIAVI_MODULI, NOMI_MODULI } from '$lib/moduli';
	import Filtro from '$lib/components/Filtro.svelte';
	import SchedaProgetto from '$lib/components/SchedaProgetto.svelte';
	import Voce from '$lib/components/Voce.svelte';

	const { data } = $props();
	const corso = $derived(data.corso);

	let modulo = $state(null);
	let filtri = $state(null);

	const conta = (id) => corso.progetti.filter((p) => p.moduli.includes(id)).length;
	const moduli = $derived(
		Object.entries(NOMI_MODULI).map(([id, testo]) => ({ id, testo, quanti: conta(id) }))
	);
	const visibili = $derived(corso.progetti.filter((p) => !modulo || p.moduli.includes(modulo)));

	// The filter is kept in the address (#data-visualization), so it can be linked to.
	function leggiIndirizzo() {
		const chiave = location.hash.slice(1);
		modulo = Object.keys(CHIAVI_MODULI).find((id) => CHIAVI_MODULI[id] === chiave) ?? null;
		if (modulo) filtri?.scrollIntoView();
	}
	afterNavigate(leggiIndirizzo);

	function filtra(id) {
		modulo = id;
		replaceState(id ? `#${CHIAVI_MODULI[id]}` : location.pathname, {});
	}
</script>

<svelte:window onhashchange={leggiIndirizzo} />

<main class="respiro">
	<div class="affiancata">
		<div class="informazioni">
			<div class="titolo">
				<h1 class="pillola">{corso.titolo} <span>{corso.anno}</span></h1>
				<a class="pillola" href="{base}/progetti">
					Tutti i progetti
					<svg aria-hidden="true" width="7" height="10" viewBox="0 0 7 10" fill="currentColor"
						><path d="M7 0v10L0 5z" /></svg
					>
				</a>
			</div>
			<div class="pannello">
				<Voce titolo="Progetti">{corso.progetti.length}</Voce>
				<Voce titolo="Descrizione">
					<PortableText value={corso.descrizione} />
				</Voce>
				<Voce titolo="{corso.studenti.length} studenti">
					<ul class="studenti">
						{#each corso.studenti as studente}<li>{studente}</li>{/each}
					</ul>
				</Voce>
			</div>
		</div>

		<section class="progetti" aria-label="Progetti">
			<div class="filtri" bind:this={filtri}>
				<Filtro
					nome="modulo"
					tutti={corso.progetti.length}
					opzioni={moduli}
					scelta={modulo}
					scegli={filtra}
				/>
			</div>
			<div class="schede">
				{#each visibili as progetto, i (progetto.percorso)}
					<SchedaProgetto {progetto} livello="h2" eager={i < 4} />
				{/each}
			</div>
		</section>
	</div>
</main>

<style>
	.titolo {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--spazio);
	}
	svg {
		flex: none;
		color: var(--spento);
	}
	.studenti {
		columns: 2;
		column-gap: var(--spazio);
	}
	.studenti li {
		break-inside: avoid;
	}
	.progetti {
		display: grid;
		gap: var(--spazio);
	}
	.filtri {
		scroll-margin-top: var(--testata);
	}
	.schede {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--spazio);
	}
	@media (max-width: 1000px) {
		.progetti {
			margin-top: 24px;
		}
	}
</style>
