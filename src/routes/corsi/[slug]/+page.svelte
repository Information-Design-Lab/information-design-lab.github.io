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

	// Every course is filtered by module. Where the groups are archives, by archive too.
	const archivi = $derived(corso.tipo === 'archivio' ? corso.note : []);

	const conModulo = (p, id) => !id || p.moduli.includes(id);
	const conArchivio = (p, slug) => !slug || p.archivio?.slug === slug;
	const trova = (m, a) => corso.progetti.filter((p) => conModulo(p, m) && conArchivio(p, a));

	const visibili = $derived(trova(modulo, archivio));
	// Each filter counts the projects it would show together with the other one.
	const opzioniModulo = $derived(
		Object.entries(NOMI_MODULI).map(([id, testo]) => ({
			id,
			testo,
			quanti: trova(id, archivio).length
		}))
	);
	const opzioniArchivio = $derived(
		archivi.map((a) => ({ id: a.slug, testo: a.nome, quanti: trova(modulo, a.slug).length }))
	);
	// The module and the archive picked in the filters are introduced above their projects.
	const note = $derived(
		[
			modulo && corso.note.find((n) => n.modulo === modulo),
			archivi.find((a) => a.slug === archivio)
		].filter((n) => n?.testo.length)
	);

	// The filters are kept in the address (#data-visualization,discogs), so they can be linked to.
	afterNavigate(() => {
		const chiavi = decodeURIComponent(location.hash.slice(1)).split(',');
		modulo = Object.keys(CHIAVI_MODULI).find((id) => chiavi.includes(CHIAVI_MODULI[id])) ?? null;
		archivio = archivi.find((a) => chiavi.includes(a.slug))?.slug ?? null;
		if (modulo || archivio) filtri?.scrollIntoView();
	});

	function filtra(nuovo) {
		if ('modulo' in nuovo) modulo = nuovo.modulo;
		if ('archivio' in nuovo) archivio = nuovo.archivio;
		const chiavi = [CHIAVI_MODULI[modulo], archivio].filter(Boolean).join(',');
		replaceState(chiavi ? `#${chiavi}` : location.pathname, {});
	}
</script>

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
					tutti={trova(null, archivio).length}
					opzioni={opzioniModulo}
					scelta={modulo}
					scegli={(id) => filtra({ modulo: id })}
				/>
				{#if archivi.length}
					<Filtro
						nome="archivio"
						tutti={trova(modulo, null).length}
						opzioni={opzioniArchivio}
						scelta={archivio}
						scegli={(slug) => filtra({ archivio: slug })}
					/>
				{/if}
			</div>
			{#if note.length}
				<div class="pannello">
					{#each note as nota (nota.id)}
						<Voce titolo={nota.modulo ? NOMI_MODULI[nota.modulo] : nota.nome}>
							<PortableText value={nota.testo} />
						</Voce>
					{/each}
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
