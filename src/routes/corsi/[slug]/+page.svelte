<script>
	import { afterNavigate, replaceState } from '$app/navigation';
	import { PortableText } from '@portabletext/svelte';
	import { stileCorso } from '$lib/colore';
	import { CHIAVI_MODULI, NOMI_MODULI } from '$lib/moduli';
	import Prosa from '$lib/components/Prosa.svelte';
	import SchedaProgetto from '$lib/components/SchedaProgetto.svelte';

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
		Object.keys(NOMI_MODULI).map((id) => ({
			id,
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

<div class="pagina" style={stileCorso(corso.colore)}>
	<main>
		<section class="testata">
			<div class="titolo">
				<h1 class="titolone" class:lungo={corso.titolo.length > 21}>{corso.titolo}</h1>
				<span class="anno">{corso.anno}</span>
			</div>
			<div class="colonne">
				<Prosa {...corso.descrizione} />
				<div>
					<h2 class="conta">{corso.studenti.length} studenti</h2>
					<ul class="studenti">
						{#each corso.studenti as studente}
							<li>{studente}</li>
						{/each}
					</ul>
				</div>
			</div>
		</section>

		<section class="progetti">
			<div class="barra" bind:this={filtri}>
				<h2 class="sezione">Progetti</h2>
				{#if perModulo}
					<div class="filtri" role="group" aria-label="Filtra i progetti">
						<div class="gruppo">
							<button type="button" aria-pressed={!modulo} onclick={() => filtra({ modulo: null })}>
								Tutti {nellArchivio.length}
							</button>
							{#each moduli as { id, quanti } (id)}
								<button
									type="button"
									aria-pressed={modulo === id}
									onclick={() => filtra({ modulo: id })}
								>
									{NOMI_MODULI[id]}
									{quanti}
								</button>
							{/each}
						</div>
						{#if archivi.length}
							<div class="gruppo">
								<span class="nome">Archivio</span>
								{#each archivi as a (a.slug)}
									<button
										type="button"
										class="neutro"
										aria-pressed={archivio === a.slug}
										onclick={() => filtra({ archivio: archivio === a.slug ? null : a.slug })}
									>
										{a.nome}
									</button>
								{/each}
							</div>
						{/if}
					</div>
				{/if}
			</div>

			{#if nota}
				<div class="nota">
					<PortableText value={nota.testo} />
					<div class="piccolo"><PortableText value={[...nota.crediti, ...nota.grazie]} /></div>
				</div>
			{/if}

			<div class="griglia">
				{#each visibili as progetto (progetto.percorso)}
					<SchedaProgetto {progetto} />
				{/each}
			</div>
		</section>
	</main>

	{#if corso.grazie.length}
		<footer class="piccolo"><PortableText value={corso.grazie} /></footer>
	{/if}
</div>

<style>
	.testata {
		display: flex;
		flex-direction: column;
		gap: 56px;
		padding: 40px var(--margine) 64px;
	}
	.titolo {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 20px;
	}
	.anno {
		flex: none;
		padding: 6px 12px;
		border-radius: 99px;
		background: var(--corso);
		box-shadow: 0 0 6px 2px var(--corso);
		color: var(--corso-testo);
		font-size: 16px;
		font-weight: 700;
		line-height: 1;
	}
	.conta {
		margin: 0 0 14px;
		font-size: 16px;
		font-weight: 500;
		color: #ababab;
	}
	.studenti {
		margin: 0;
		padding: 0;
		list-style: none;
		columns: 2;
		column-gap: 24px;
	}
	.studenti li {
		break-inside: avoid;
		font-size: 18px;
		font-weight: 500;
		line-height: 1.6;
	}
	.barra {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
		scroll-margin-top: 88px;
	}
	.filtri {
		display: flex;
		flex-wrap: wrap;
		gap: 12px 40px;
	}
	.gruppo {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
	}
	.nome {
		font-size: 14px;
		color: #ababab;
	}
	.filtri button {
		min-height: 44px;
		padding: 0 20px;
		border: 1px solid var(--corso);
		border-radius: 99px;
		background: none;
		color: #fff;
		font-size: 16px;
		font-weight: 500;
	}
	.filtri .neutro {
		border-color: #6b6b6b;
	}
	.filtri button:hover {
		border-color: #fff;
	}
	.filtri button[aria-pressed='true'] {
		border-color: var(--corso);
		background: var(--corso);
		color: var(--corso-testo);
	}
	.progetti {
		display: flex;
		flex-direction: column;
		gap: 36px;
		padding: 40px var(--margine) 72px;
		border-top: 2px solid #fff;
	}
	.sezione {
		margin: 0;
		font-size: 60px;
		font-weight: 400;
		line-height: 1;
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	.nota {
		max-width: 800px;
	}
	.nota :global(p) {
		margin: 0 0 10px;
		font-size: 20px;
		font-weight: 500;
		line-height: 1.4;
		text-wrap: pretty;
	}
	.piccolo :global(p),
	.nota .piccolo :global(p) {
		margin: 0;
		max-width: 680px;
		font-size: 15px;
		font-weight: 400;
		line-height: 1.45;
		color: #ababab;
	}
	.griglia {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr));
		gap: 48px 24px;
	}
	footer {
		padding: 24px var(--margine) 40px;
		border-top: 1px solid #4a4a4a;
	}
	@media (max-width: 640px) {
		.testata {
			gap: 28px;
			padding-top: 24px;
			padding-bottom: 40px;
		}
		.studenti li {
			font-size: 15px;
		}
		.filtri .gruppo {
			gap: 8px;
		}
		.filtri button {
			padding: 0 14px;
			font-size: 15px;
		}
		.nome {
			width: 100%;
		}
		.sezione {
			font-size: 40px;
		}
		.nota :global(p) {
			font-size: 17px;
		}
		.progetti {
			gap: 24px;
			padding-top: 28px;
			padding-bottom: 48px;
		}
		.griglia {
			row-gap: 24px;
		}
	}
</style>
