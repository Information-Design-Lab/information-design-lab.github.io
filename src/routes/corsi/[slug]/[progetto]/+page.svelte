<script>
	import { base } from '$app/paths';
	import { stileCorso } from '$lib/colore';
	import { NOMI_MODULI } from '$lib/moduli';
	import Etichetta from '$lib/components/Etichetta.svelte';
	import Immagine from '$lib/components/Immagine.svelte';
	import Ingrandimento from '$lib/components/Ingrandimento.svelte';
	import NotaContesto from '$lib/components/NotaContesto.svelte';
	import Prosa from '$lib/components/Prosa.svelte';
	import SchedaProgetto from '$lib/components/SchedaProgetto.svelte';
	import Video from '$lib/components/Video.svelte';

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

{#snippet foto(immagine, sizes, eager = false)}
	<button
		type="button"
		class="foto"
		aria-label="Ingrandisci: {immagine.alt}"
		onclick={() => ingrandimento.apri(immagine)}
	>
		<Immagine {immagine} {sizes} {eager} />
	</button>
{/snippet}

{#snippet collegamento(link)}
	{#if link}
		<a class="pulsante" href={link.url} target="_blank" rel="noopener">{link.etichetta}</a>
	{/if}
{/snippet}

{#snippet materiali(parte)}
	{@const copertura = coperturaVideo(parte)}
	{@const immagini = galleria(parte).filter((i) => i !== copertura)}
	{#if immagini.length}
		<div
			class="galleria"
			class:tre={immagini.length === 3 && parte.modulo === 'experience'}
			class:prima={immagini.length === 3 && parte.modulo === 'data'}
			class:quattro={immagini.length === 4}
			class:schermate={parte.modulo === 'data'}
		>
			{#each immagini as immagine (immagine.src)}
				{@render foto(immagine, '(max-width: 640px) 100vw, 50vw')}
			{/each}
		</div>
	{/if}
	{#if parte.video}
		{#key parte.video}
			<div class="video">
				<Video
					bind:this={video}
					src={parte.video}
					{copertura}
					sfondo={apertura[0]}
					titolo={progetto.titolo}
				/>
			</div>
		{/key}
	{/if}
{/snippet}

<div class="pagina" style={stileCorso(corso.colore)}>
	<main>
		<section class="testata">
			<a class="indietro" href="{base}/corsi/{corso.slug}">
				<svg
					aria-hidden="true"
					width="18"
					height="18"
					viewBox="0 0 18 18"
					fill="none"
					stroke="currentColor"
					stroke-width="1.75"><path d="M8 3 2 9l6 6M2 9h14" /></svg
				>
				{corso.titolo}
				{corso.anno}
			</a>
			<div class="riga">
				<div class="titolo">
					<h1 class="titolone" class:lungo={progetto.titolo.length > 21}>{progetto.titolo}</h1>
					{#each progetto.moduli as modulo}
						<Etichetta testo={NOMI_MODULI[modulo]} />
					{/each}
					{#if progetto.archivio}
						<Etichetta testo={progetto.archivio.nome} neutra />
					{/if}
				</div>
				{#if digitale && parti[0].link}
					<a class="azione" href={parti[0].link.url} target="_blank" rel="noopener">
						{parti[0].link.etichetta}
						<svg
							aria-hidden="true"
							width="16"
							height="16"
							viewBox="0 0 16 16"
							fill="none"
							stroke="currentColor"
							stroke-width="2"><path d="M3 13 13 3M5 3h8v8" /></svg
						>
					</a>
				{:else if digitale && parti[0].video}
					<button type="button" class="azione" onclick={() => video.avvia()}>
						Guarda il video
						<svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"
							><path d="M3 1.5v13l11-6.500z" /></svg
						>
					</button>
				{/if}
			</div>
		</section>

		<div class="apertura" class:coppia={apertura.length > 1} class:schermate={digitale}>
			{#each apertura as immagine (immagine.src)}
				{@render foto(
					immagine,
					apertura.length > 1 ? '(max-width: 640px) 100vw, 50vw' : '100vw',
					true
				)}
			{/each}
		</div>

		<section class="colonne racconto">
			<div class="scheda">
				<dl>
					{#if progetto.studenti.length}
						<div>
							<dt>{progetto.studenti.length > 1 ? 'Studenti' : 'Studente'}</dt>
							{#each progetto.studenti as studente}<dd>{studente}</dd>{/each}
						</div>
					{/if}
					{#if progetto.tipologia}
						<div>
							<dt>Tipologia</dt>
							<dd>{progetto.tipologia}</dd>
						</div>
					{/if}
					<div>
						<dt>Anno</dt>
						<dd>{progetto.anno}</dd>
					</div>
				</dl>
				{#if !inParti && !digitale}
					{@render collegamento(parti[0].link)}
				{/if}
			</div>
			<div>
				<Prosa {...progetto.testo} />
				{#if data.nota}
					<NotaContesto nota={data.nota} {corso} />
				{/if}
			</div>
		</section>

		{#if inParti}
			{#each parti as parte (parte.modulo)}
				<section class="parte">
					<div class="colonne">
						<div class="scheda">
							<h2 class="sezione">{NOMI_MODULI[parte.modulo]}</h2>
							{@render collegamento(parte.link)}
						</div>
						<Prosa testo={parte.descrizione} />
					</div>
					{@render materiali(parte)}
				</section>
			{/each}
		{:else}
			<section class="materiali">{@render materiali(parti[0])}</section>
		{/if}

		{#if data.altri.length}
			<section class="colonne altri">
				<h2 class="sezione">
					{progetto.studenti.length > 1
						? 'Altri progetti degli stessi studenti'
						: `Altri progetti di ${progetto.studenti[0]}`}
				</h2>
				<div class="griglia">
					{#each data.altri as altro (altro.percorso)}
						<SchedaProgetto progetto={altro} />
					{/each}
				</div>
			</section>
		{/if}
	</main>

	<nav aria-label="Altri progetti del corso">
		{#each [['Precedente', data.precedente], ['Successivo', data.successivo]] as [nome, vicino]}
			{#if vicino}
				<a class="vicino" class:dopo={nome === 'Successivo'} href="{base}{vicino.percorso}">
					<Immagine immagine={vicino.copertina} alt="" sizes="132px" />
					<span>
						<small>{nome}</small>
						<strong>{vicino.titolo}</strong>
					</span>
				</a>
			{/if}
		{/each}
	</nav>
</div>

<Ingrandimento bind:this={ingrandimento} immagini={tutte} />

<style>
	.testata {
		display: flex;
		flex-direction: column;
		gap: 28px;
		padding: 16px var(--margine) 32px;
	}
	.indietro {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		gap: 10px;
		min-height: 44px;
		color: #fff;
		font-size: 16px;
		font-weight: 500;
		text-decoration: none;
	}
	.indietro:hover {
		color: var(--corso);
	}
	.titolo {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 14px;
	}
	.riga {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 24px;
	}
	.azione {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 12px;
		min-height: 56px;
		padding: 0 28px;
		border: 0;
		border-radius: 99px;
		background: var(--corso);
		color: var(--corso-testo);
		font-size: 18px;
		font-weight: 600;
		text-decoration: none;
	}
	.azione:hover {
		background: #fff;
		color: #000;
	}
	.foto {
		display: block;
		width: 100%;
		padding: 0;
		border: 0;
		background: #161616;
		cursor: zoom-in;
	}
	.foto :global(img) {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.apertura > :global(.foto) {
		aspect-ratio: 2 / 1;
	}
	.coppia {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px;
		padding: 0 var(--margine);
	}
	.coppia > :global(.foto) {
		aspect-ratio: 1;
	}
	/* Screenshots are shown whole, with a thin border around them. */
	.apertura.schermate:not(.coppia) {
		padding: 0 var(--margine);
	}
	.schermate > :global(.foto) {
		border: 1px solid #4a4a4a;
	}
	.apertura.schermate > :global(.foto) {
		aspect-ratio: auto;
	}
	.schermate > :global(.foto img) {
		height: auto;
	}
	.racconto {
		padding: 56px var(--margine) 72px;
	}
	.scheda {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 28px;
	}
	dl {
		display: flex;
		flex-direction: column;
		gap: 20px;
		margin: 0;
	}
	dt {
		margin-bottom: 4px;
		font-size: 14px;
		font-weight: 400;
		color: #ababab;
	}
	dd {
		margin: 0;
		font-size: 18px;
		font-weight: 500;
		line-height: 1.4;
	}
	.pulsante {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 20px;
		border: 1px solid var(--corso);
		border-radius: 99px;
		box-shadow:
			inset 0 0 4px 2px var(--corso),
			0 0 4px 2px var(--corso);
		color: #fff;
		font-size: 16px;
		font-weight: 500;
		text-decoration: none;
		transition: background-color 0.3s;
	}
	.pulsante:hover {
		background: var(--corso);
		color: var(--corso-testo);
	}
	.materiali {
		padding: 0 var(--margine) 88px;
	}
	.materiali:empty {
		display: none;
	}
	.parte {
		padding: 40px var(--margine) 72px;
		border-top: 2px solid #fff;
	}
	.parte > .colonne {
		margin-bottom: 40px;
	}
	.galleria {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 24px;
		align-items: start;
	}
	.galleria.tre {
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}
	.galleria.prima > :global(:first-child) {
		grid-column: 1 / -1;
	}
	.galleria.quattro {
		grid-template-columns: repeat(4, minmax(0, 1fr));
	}
	.video {
		margin-top: 24px;
	}
	.video:first-child {
		margin-top: 0;
	}
	.sezione {
		margin: 0;
		font-size: 44px;
		font-weight: 400;
		line-height: 1.05;
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	.altri {
		padding: 40px var(--margine) 72px;
		border-top: 2px solid #fff;
	}
	.griglia {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(260px, 100%), 1fr));
		gap: 36px 24px;
	}
	nav {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		gap: 24px;
		padding: 28px var(--margine) 40px;
		border-top: 1px solid #4a4a4a;
	}
	.vicino {
		display: flex;
		align-items: center;
		gap: 16px;
		max-width: 46%;
		color: #fff;
		text-decoration: none;
	}
	.vicino.dopo {
		flex-direction: row-reverse;
		margin-left: auto;
		text-align: right;
	}
	.vicino :global(img) {
		flex: none;
		width: 132px;
		height: 88px;
		object-fit: cover;
	}
	small {
		display: block;
		font-size: 14px;
		color: #ababab;
	}
	strong {
		font-size: 26px;
		font-weight: 500;
	}
	.vicino:hover strong {
		color: var(--corso);
	}
	@media (max-width: 640px) {
		.testata {
			gap: 20px;
			padding-top: 12px;
			padding-bottom: 24px;
		}
		.azione {
			width: 100%;
			min-height: 48px;
			font-size: 16px;
		}
		.apertura:not(.schermate) > :global(.foto) {
			aspect-ratio: 4 / 3;
		}
		.coppia {
			gap: 12px;
		}
		.apertura.coppia > :global(.foto) {
			aspect-ratio: 1;
		}
		.galleria.quattro {
			grid-template-columns: repeat(2, minmax(0, 1fr));
			gap: 12px;
		}
		.racconto {
			padding-top: 28px;
			padding-bottom: 40px;
		}
		.galleria,
		.galleria.tre {
			grid-template-columns: minmax(0, 1fr);
			gap: 16px;
		}
		.video {
			margin-top: 16px;
		}
		.materiali,
		.parte {
			padding-bottom: 48px;
		}
		.sezione {
			font-size: 28px;
		}
		.altri {
			padding-top: 28px;
			padding-bottom: 40px;
		}
		nav {
			flex-direction: column;
		}
		.vicino,
		.vicino.dopo {
			flex-direction: row;
			max-width: none;
			margin-left: 0;
			text-align: left;
		}
		.vicino :global(img) {
			width: 84px;
			height: 56px;
		}
		strong {
			font-size: 18px;
		}
	}
</style>
