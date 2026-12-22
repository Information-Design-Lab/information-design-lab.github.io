<script>
	import { base } from '$app/paths';
	import { PortableText } from '@portabletext/svelte';
	import { docenteDi, NOMI_MODULI } from '$lib/moduli';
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

	// "A, B e C"
	const elenco = new Intl.ListFormat('it');

	// The project's link is under its information. When more parts have one, each is with the
	// text of its part.
	const link = $derived(parti.map((p) => p.link).filter(Boolean));
</script>

{#snippet collegamento(link)}
	{#if link}
		<a class="pillola chiara" href={link} target="_blank" rel="noopener">
			Apri il progetto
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

{#snippet freccia(d)}
	<svg aria-hidden="true" width="7" height="10" viewBox="0 0 7 10" fill="currentColor"
		><path {d} /></svg
	>
{/snippet}

<!-- On one line: when there is no room, the names are cut before the title. -->
{#snippet vicino(direzione, { titolo, studenti })}
	<span class="vicino">
		<span class="visually-hidden">{direzione}: </span>
		<span>{titolo}</span>
		{#if studenti.length}<span class="spento">di {elenco.format(studenti)}</span>{/if}
	</span>
{/snippet}

<main>
	{#key progetto.percorso}
		{#if ordinate.some((p) => immaginiDi(p).length || p.video)}
			<Carosello
				diapositive={ordinate.flatMap(diapositive)}
				immagini={ordinate.flatMap(immaginiDi)}
				titolo={progetto.titolo}
			/>
		{/if}
	{/key}

	<div class="affiancata testi">
		<div class="dati">
			<div class="pannello">
				<Voce titolo="Progetto"><h1>{progetto.titolo}</h1></Voce>
				<Voce titolo="Corso"><a href="{base}/corsi/{corso.slug}">{corso.titolo}</a></Voce>
				<Voce titolo="Anno">{corso.anno}</Voce>
				{#if progetto.studenti.length}
					<Voce titolo={progetto.studenti.length > 1 ? 'Studenti' : 'Studente'}>
						<ul>
							{#each progetto.studenti as studente}<li>{studente}</li>{/each}
						</ul>
					</Voce>
				{/if}
				{#if progetto.moduli.length}
					<Voce titolo={progetto.moduli.length > 1 ? 'Moduli' : 'Modulo'}>
						<ul>
							{#each progetto.moduli as modulo}
								{@const docente = docenteDi(modulo, corso.anno)}
								<li>
									{NOMI_MODULI[modulo]}
									{#if docente}<div class="spento">Docente: {docente}</div>{/if}
								</li>
							{/each}
						</ul>
					</Voce>
				{/if}
				{#if progetto.tipologia}<Voce titolo="Tipologia">{progetto.tipologia}</Voce>{/if}
			</div>
			{#if link.length === 1}{@render collegamento(link[0])}{/if}
		</div>
		<div class="pannello">
			<Voce titolo="Descrizione">
				{#each ordinate as parte}
					<div class="parte">
						{#if inParti}<h3 class="spento">{parte.nome}</h3>{/if}
						<PortableText value={parte.descrizione} />
						{#if link.length > 1}
							<div class="collegamento">{@render collegamento(parte.link)}</div>
						{/if}
					</div>
				{/each}
			</Voce>
			{#if progetto.gruppo.testo.length}
				<!-- The group behind the project: a team's topic, an archive or a module. -->
				<Voce titolo="Contesto">
					<h3 class="spento">{progetto.gruppo.nome}</h3>
					<PortableText value={progetto.gruppo.testo} />
				</Voce>
			{/if}
		</div>
	</div>

	<nav class="affiancata" aria-label="Altri progetti del corso">
		{#if data.precedente}
			<a class="pillola" href="{base}{data.precedente.percorso}">
				{@render freccia('M7 0v10L0 5z')}
				{@render vicino('Precedente', data.precedente)}
			</a>
		{/if}
		{#if data.successivo}
			<a class="pillola dopo" href="{base}{data.successivo.percorso}">
				{@render vicino('Successivo', data.successivo)}
				{@render freccia('M0 0v10L7 5z')}
			</a>
		{/if}
	</nav>
</main>

<style>
	h1 {
		font-weight: 600;
		overflow-wrap: anywhere;
	}
	svg {
		flex: none;
	}
	.pillola:not(.chiara) svg {
		color: var(--spento);
	}
	.testi {
		margin-top: 32px;
	}
	.dati {
		display: grid;
		gap: var(--spazio);
	}
	/* Two modules, each with its teacher. */
	li:has(.spento) + li {
		margin-top: 0.5em;
	}
	.collegamento {
		max-width: 220px;
		margin-top: 12px;
	}
	.parte + .parte {
		margin-top: 0.9em;
	}
	nav {
		margin-top: 48px;
	}
	.vicino {
		display: flex;
		flex: 1;
		gap: 0.3em;
		min-width: 0;
	}
	.vicino > span {
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.vicino > .spento {
		flex-shrink: 9999;
	}
	.dopo {
		grid-column: -2;
	}
</style>
