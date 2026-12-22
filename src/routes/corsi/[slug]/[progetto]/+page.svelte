<script>
	import { base } from '$app/paths';
	import { PortableText } from '@portabletext/svelte';
	import { CHIAVI_MODULI, NOMI_MODULI } from '$lib/moduli';
	import Carosello from '$lib/components/Carosello.svelte';
	import Voce from '$lib/components/Voce.svelte';

	const { data } = $props();
	const progetto = $derived(data.progetto);
	const corso = $derived(data.corso);
	const parti = $derived(progetto.parti);
	const inParti = $derived(parti.length > 1);

	// The first picture is a wide one, when there is one. In a project made of two
	// parts its part comes first, so that the pictures of each part stay together.
	const conApertura = $derived(parti.findLast((p) => p.principale) ?? parti[0]);
	const ordinate = $derived([conApertura, ...parti.filter((p) => p !== conApertura)]);

	const immaginiDi = (parte) => [
		...(parte.principale ? [parte.principale] : []),
		...parte.immagini
	];
	function diapositive(parte) {
		let immagini = immaginiDi(parte);
		// Installations have heavy videos, slow to show a frame of their own: when there
		// are enough pictures, one becomes the video's cover.
		const copertura =
			parte.video && parte.modulo === 'experience' && immagini.length > 3 ? immagini[2] : null;
		const sfondo = immagini[0];
		immagini = immagini.filter((i) => i !== copertura);
		const { nome, modulo, video } = parte;
		const out = immagini.map((immagine) => ({ immagine, modulo, parte: nome }));
		// The video comes second, where its beginning already shows.
		if (video) out.splice(1, 0, { video, copertura, sfondo, modulo, parte: nome });
		return out;
	}

	// Digital projects are there to be opened: without a link, their video is the
	// main action.
	const conVideo = $derived(
		!inParti && parti[0].modulo === 'data' && parti[0].video && !parti[0].link
	);

	let carosello = $state(null);
</script>

{#snippet collegamento(link)}
	{#if link}
		<a class="pillola chiara" href={link.url} target="_blank" rel="noopener">
			{link.etichetta}
			<svg
				aria-hidden="true"
				width="10"
				height="10"
				viewBox="0 0 10 10"
				fill="none"
				stroke="currentColor"
				stroke-width="1.5"><path d="M1 9 9 1M2.500 1H9v6.500" /></svg
			>
		</a>
	{/if}
{/snippet}

<!-- What a visitor needs to know about the module or the archive behind the project. -->
{#snippet spiegazione(nota, tutti)}
	<details>
		<summary>{nota.modulo ? NOMI_MODULI[nota.modulo] : nota.nome}</summary>
		<PortableText value={nota.testo} />
		<p>
			<a href="{base}/corsi/{corso.slug}#{CHIAVI_MODULI[nota.modulo] ?? nota.slug}">{tutti}</a>
		</p>
	</details>
{/snippet}

<main>
	{#key progetto.percorso}
		{#if ordinate.some((p) => immaginiDi(p).length || p.video)}
			<Carosello
				bind:this={carosello}
				diapositive={ordinate.flatMap(diapositive)}
				immagini={ordinate.flatMap(immaginiDi)}
				titolo={progetto.titolo}
			/>
		{/if}
	{/key}

	<div class="griglia testata">
		<h1 class="pillola mezza">{progetto.titolo} <span>{corso.anno}</span></h1>
		<a
			class="pillola"
			class:mezza={!conVideo && (inParti || !parti[0].link)}
			href="{base}/corsi/{corso.slug}"
		>
			{corso.titolo}
			<svg aria-hidden="true" width="7" height="10" viewBox="0 0 7 10" fill="currentColor"
				><path d="M7 0v10L0 5z" /></svg
			>
		</a>
		{#if !inParti && parti[0].link}
			{@render collegamento(parti[0].link)}
		{:else if conVideo}
			<button type="button" class="pillola chiara" onclick={() => carosello.guardaVideo()}>
				Guarda il video
				<svg aria-hidden="true" width="10" height="10" viewBox="0 0 16 16" fill="currentColor"
					><path d="M3 1.500v13l11-6.500z" /></svg
				>
			</button>
		{/if}
	</div>

	<div class="affiancata testi">
		<div>
			{#if progetto.studenti.length}
				<Voce titolo={progetto.studenti.length > 1 ? 'Studenti' : 'Studente'}>
					<ul>
						{#each progetto.studenti as studente}<li>{studente}</li>{/each}
					</ul>
				</Voce>
			{/if}
			{#if progetto.moduli.length}
				<Voce titolo={progetto.moduli.length > 1 ? 'Moduli' : 'Modulo'}>
					{#if data.nota?.modulo}
						{@render spiegazione(data.nota, 'Tutti i progetti del modulo')}
					{:else}
						{progetto.moduli.map((m) => NOMI_MODULI[m]).join(', ')}
					{/if}
				</Voce>
			{/if}
			{#if progetto.archivio && data.nota}
				<Voce titolo="Archivio">
					{@render spiegazione(data.nota, 'Tutti i progetti su questo archivio')}
				</Voce>
			{/if}
			{#if progetto.tipologia}<Voce titolo="Tipologia">{progetto.tipologia}</Voce>{/if}
		</div>
		<div>
			<Voce titolo="Descrizione">
				<PortableText value={progetto.testo} />
			</Voce>
			{#if inParti}
				{#each ordinate as parte}
					<Voce titolo={parte.nome}>
						<PortableText value={parte.descrizione} />
						{#if parte.link}
							<div class="collegamento">{@render collegamento(parte.link)}</div>
						{/if}
					</Voce>
				{/each}
			{/if}
		</div>
	</div>

	<nav class="affiancata" aria-label="Altri progetti del corso">
		{#if data.precedente}
			<a class="pillola" href="{base}{data.precedente.percorso}">
				<span class="spento">Precedente</span>
				<span>{data.precedente.titolo}</span>
			</a>
		{/if}
		{#if data.successivo}
			<a class="pillola dopo" href="{base}{data.successivo.percorso}">
				<span class="spento">Successivo</span>
				<span>{data.successivo.titolo}</span>
			</a>
		{/if}
	</nav>
</main>

<style>
	.testata {
		margin-top: 32px;
	}
	h1 {
		overflow-wrap: anywhere;
	}
	svg {
		flex: none;
	}
	.pillola:not(.chiara) svg {
		color: var(--spento);
	}
	.testi {
		padding: 10px var(--lato) 0;
		column-gap: calc(var(--lato) * 2 + var(--spazio));
	}
	.collegamento {
		max-width: 220px;
		margin-top: 12px;
	}
	summary {
		cursor: pointer;
	}
	details[open] summary {
		margin-bottom: 0.9em;
	}
	nav {
		margin-top: 48px;
	}
	.dopo {
		grid-column: -2;
	}
	@media (max-width: 1000px) {
		.testi {
			row-gap: 0;
		}
	}
</style>
