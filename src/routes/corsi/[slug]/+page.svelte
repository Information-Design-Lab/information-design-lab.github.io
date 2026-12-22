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
	let archivio = $state(null);
	let filtri = $state(null);

	const perModulo = $derived(corso.tipo !== 'progetto');
	const archivi = $derived(corso.tipo === 'archivio' ? corso.note : []);
	const notaArchivio = $derived(archivi.find((a) => a.slug === archivio));

	const nellArchivio = $derived(
		corso.progetti.filter((p) => !archivio || p.archivio?.slug === archivio)
	);
	const visibili = $derived(nellArchivio.filter((p) => !modulo || p.moduli.includes(modulo)));
	const moduli = $derived(
		Object.entries(NOMI_MODULI).map(([id, testo]) => ({
			id,
			testo,
			quanti: nellArchivio.filter((p) => p.moduli.includes(id)).length
		}))
	);
	// The module or archive picked in the filter is introduced above its projects.
	const nota = $derived(
		notaArchivio ?? corso.note.find((n) => n.modulo && n.modulo === modulo) ?? null
	);

	// The filter is kept in the address (#data-visualization, #discogs), so it can be linked to.
	function leggiIndirizzo() {
		const chiave = decodeURIComponent(location.hash.slice(1));
		modulo =
			(perModulo && Object.keys(CHIAVI_MODULI).find((id) => CHIAVI_MODULI[id] === chiave)) || null;
		archivio = archivi.some((a) => a.slug === chiave) ? chiave : null;
		if (modulo || archivio) filtri?.scrollIntoView();
	}
	afterNavigate(leggiIndirizzo);

	function filtra(nuovo) {
		if ('modulo' in nuovo) modulo = nuovo.modulo;
		if ('archivio' in nuovo) archivio = nuovo.archivio;
		const chiave = archivio ?? CHIAVI_MODULI[modulo];
		replaceState(chiave ? `#${chiave}` : location.pathname, {});
	}
</script>

<main class="respiro">
	<div class="affiancata">
		<div class="informazioni">
			<div class="titolo">
				<h1 class="pillola">{corso.titolo}</h1>
				<a class="pillola" href="{base}/progetti">
					Tutti i progetti
					<svg aria-hidden="true" width="7" height="10" viewBox="0 0 7 10" fill="currentColor"
						><path d="M7 0v10L0 5z" /></svg
					>
				</a>
			</div>
			<div class="pannello">
				<Voce titolo="Anno">{corso.anno}</Voce>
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
			{#if perModulo}
				<div class="filtri" bind:this={filtri}>
					<Filtro
						tutti={nellArchivio.length}
						opzioni={moduli}
						scelta={modulo}
						scegli={(id) => filtra({ modulo: id })}
					/>
					{#if archivi.length}
						<Filtro
							nome="archivio"
							opzioni={archivi.map((a) => ({ id: a.slug, testo: a.nome }))}
							scelta={archivio}
							scegli={(slug) => filtra({ archivio: slug })}
						/>
					{/if}
				</div>
			{/if}
			{#if nota}
				<div class="pannello">
					<Voce titolo={nota.modulo ? NOMI_MODULI[nota.modulo] : nota.nome}>
						<PortableText value={nota.testo} />
					</Voce>
				</div>
			{/if}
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
	h1 {
		font-weight: 600;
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
	.progetti,
	.filtri {
		display: grid;
		gap: var(--spazio);
	}
	.filtri {
		gap: 8px;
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
