<script>
	import { base } from '$app/paths';
	import { PortableText } from '@portabletext/svelte';
	import { CHIAVI_MODULI, NOMI_MODULI } from '$lib/moduli';
	import Foto from '$lib/components/Foto.svelte';
	import Ingrandimento from '$lib/components/Ingrandimento.svelte';
	import Video from '$lib/components/Video.svelte';
	import Voce from '$lib/components/Voce.svelte';

	const { data } = $props();
	const progetto = $derived(data.progetto);
	const corso = $derived(data.corso);
	const parti = $derived(progetto.parti);
	const inParti = $derived(parti.length > 1);

	// The opening image: a wide one across the page or, when a project only has
	// small square images, its first two side by side.
	const apertura = $derived.by(() => {
		const larga = parti.findLast((p) => p.principale)?.principale;
		return larga ? [larga] : parti[0].immagini.slice(0, 2);
	});
	const galleria = (parte) =>
		[...(parte.principale ? [parte.principale] : []), ...parte.immagini].filter(
			(i) => !apertura.includes(i)
		);
	// Installations have heavy videos, slow to show a frame of their own: when there
	// are three pictures left, the middle one becomes the video's cover.
	const coperturaVideo = (parte) => {
		const immagini = galleria(parte);
		return parte.video && parte.modulo === 'experience' && immagini.length === 3
			? immagini[1]
			: null;
	};
	const tutte = $derived([...apertura, ...parti.flatMap(galleria)]);

	// Digital projects are there to be opened: their link, or else their video, is
	// the main action, next to the title.
	const digitale = $derived(!inParti && parti[0].modulo === 'data');

	let ingrandimento;
	let video = $state(null);
</script>

{#snippet foto(immagine, sizes, rapporto, intera, eager = false)}
	<button
		type="button"
		class="ingrandisci"
		aria-label="Ingrandisci: {immagine.alt}"
		onclick={() => ingrandimento.apri(immagine)}
	>
		<Foto {immagine} {sizes} {rapporto} {intera} {eager} etichetta="Ingrandisci" />
	</button>
{/snippet}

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

{#snippet materiali(parte)}
	{@const copertura = coperturaVideo(parte)}
	{@const immagini = galleria(parte).filter((i) => i !== copertura)}
	{@const schermate = parte.modulo === 'data'}
	{#if immagini.length}
		<div class="galleria" class:dispari={immagini.length % 2}>
			{#each immagini as immagine, i (immagine.src)}
				{@const larga = i === 0 && immagini.length % 2 === 1}
				{@render foto(
					immagine,
					larga ? '(max-width: 1000px) 100vw, 50vw' : '(max-width: 1000px) 75vw, 38vw',
					larga ? '3 / 2' : '1',
					schermate
				)}
			{/each}
		</div>
	{/if}
	{#if parte.video}
		{#key parte.video}
			<Video
				bind:this={video}
				src={parte.video}
				{copertura}
				sfondo={apertura[0]}
				titolo={progetto.titolo}
			/>
		{/key}
	{/if}
{/snippet}

<main class="respiro">
	<div class="affiancata">
		<div class="informazioni">
			<div class="titolo">
				<h1 class="pillola">{progetto.titolo}</h1>
				<a class="pillola" href="{base}/corsi/{corso.slug}">
					{corso.titolo}
					<svg aria-hidden="true" width="7" height="10" viewBox="0 0 7 10" fill="currentColor"
						><path d="M7 0v10L0 5z" /></svg
					>
				</a>
			</div>
			{#if !inParti}
				{#if parti[0].link}
					{@render collegamento(parti[0].link)}
				{:else if digitale && parti[0].video}
					<button type="button" class="pillola chiara" onclick={() => video.avvia()}>
						Guarda il video
						<svg aria-hidden="true" width="10" height="10" viewBox="0 0 16 16" fill="currentColor"
							><path d="M3 1.500v13l11-6.500z" /></svg
						>
					</button>
				{/if}
			{/if}
			<div class="pannello">
				{#if progetto.studenti.length}
					<Voce titolo={progetto.studenti.length > 1 ? 'Studenti' : 'Studente'}>
						<ul>
							{#each progetto.studenti as studente}<li>{studente}</li>{/each}
						</ul>
					</Voce>
				{/if}
				<Voce titolo="Corso">
					<a href="{base}/corsi/{corso.slug}">{corso.titolo}</a>, {corso.anno}
				</Voce>
				<Voce titolo={progetto.moduli.length > 1 ? 'Moduli' : 'Modulo'}>
					{progetto.moduli.map((m) => NOMI_MODULI[m]).join(', ')}
				</Voce>
				{#if progetto.tipologia}<Voce titolo="Tipologia">{progetto.tipologia}</Voce>{/if}
				<Voce titolo="Descrizione">
					<PortableText value={progetto.testo} />
				</Voce>
				{#if inParti}
					{#each parti as parte (parte.modulo)}
						<Voce titolo={NOMI_MODULI[parte.modulo]}>
							<PortableText value={parte.descrizione} />
							{#if parte.link}
								<div class="collegamento">{@render collegamento(parte.link)}</div>
							{/if}
						</Voce>
					{/each}
				{/if}
				{#if data.nota}
					{@const nota = data.nota}
					<Voce titolo={nota.modulo ? 'Il modulo' : 'L’archivio'}>
						<!-- What a visitor needs to know about the module or the archive behind the project. -->
						<details>
							<summary>{nota.modulo ? NOMI_MODULI[nota.modulo] : nota.nome}</summary>
							<PortableText value={nota.testo} />
							<p>
								<a href="{base}/corsi/{corso.slug}#{CHIAVI_MODULI[nota.modulo] ?? nota.slug}">
									{nota.modulo
										? 'Tutti i progetti del modulo'
										: 'Tutti i progetti su questo archivio'}
								</a>
							</p>
						</details>
					</Voce>
				{/if}
			</div>
		</div>

		<div class="immagini">
			<div class="galleria" class:dispari={apertura.length === 1}>
				{#each apertura as immagine (immagine.src)}
					{@render foto(
						immagine,
						'(max-width: 1000px) 100vw, 50vw',
						apertura.length > 1 ? '1' : '3 / 2',
						digitale,
						true
					)}
				{/each}
			</div>
			{#each parti as parte (parte.modulo)}
				{#if inParti}<h2 class="pillola">{NOMI_MODULI[parte.modulo]}</h2>{/if}
				{@render materiali(parte)}
			{/each}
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

<Ingrandimento bind:this={ingrandimento} immagini={tutte} />

<style>
	.titolo {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--spazio);
	}
	h1 {
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	svg {
		flex: none;
	}
	.titolo svg {
		color: var(--spento);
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
	.immagini {
		display: grid;
		gap: var(--spazio);
	}
	.galleria {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: var(--spazio);
		align-items: start;
	}
	/* With an odd number the first picture takes the whole width. */
	.dispari > :global(:first-child) {
		grid-column: 1 / -1;
	}
	.ingrandisci {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		border-radius: var(--raggio);
		background: none;
		cursor: zoom-in;
	}
	nav {
		margin-top: 48px;
	}
	.dopo {
		grid-column: -2;
	}
</style>
