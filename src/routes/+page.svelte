<script>
	import { base } from '$app/paths';
	import { PortableText } from '@portabletext/svelte';
	import { stileCorso } from '$lib/colore';
	import { createSquareAtMouse } from '$lib/cursorEffect.js';
	import Immagine from '$lib/components/Immagine.svelte';
	import Prosa from '$lib/components/Prosa.svelte';

	const { data } = $props();

	function quadrati(event) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		createSquareAtMouse(event.clientX, event.clientY);
	}
</script>

<div class="pagina">
	<main>
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="apertura" onmousemove={quadrati}>
			<h1 class="visually-hidden">Information design lab</h1>
			<PortableText value={data.descrizione.apertura} />
		</div>

		<section aria-label="Corsi">
			{#each data.corsi as corso, i (corso.slug)}
				<a class="corso" href="{base}/corsi/{corso.slug}" style={stileCorso(corso.colore)}>
					<div class="riga">
						<div class="nome">
							<h2 class="titolone lungo">{corso.titolo}</h2>
							<span class="anno">{corso.anno}</span>
						</div>
						<p class="numeri">{corso.progetti} progetti, {corso.studenti} studenti</p>
					</div>
					<div class="immagini">
						{#each corso.anteprime as immagine}
							<Immagine {immagine} alt="" sizes="33vw" eager={i === 0} />
						{/each}
					</div>
				</a>
			{/each}
		</section>

		<section class="laboratorio">
			<h2 class="sezione">Il laboratorio</h2>
			<div class="colonne">
				<Prosa testo={data.descrizione.testo} />
				<div class="info"><PortableText value={data.info} /></div>
			</div>
		</section>
	</main>

	<footer>
		Design and development by <a href="https://calib.ro/" target="_blank" rel="noopener">Calibro</a>
	</footer>
</div>

<style>
	.apertura {
		padding: 40px var(--margine) 64px;
	}
	.apertura :global(p) {
		margin: 0;
		max-width: 1240px;
		font-size: clamp(22px, 3.1vw, 48px);
		font-weight: 500;
		line-height: 1.2;
		letter-spacing: -0.02em;
		text-wrap: pretty;
	}
	.corso {
		display: flex;
		flex-direction: column;
		gap: 28px;
		padding: 32px var(--margine) 56px;
		border-top: 2px solid #fff;
		color: #fff;
		text-decoration: none;
	}
	.corso:focus-visible {
		outline-offset: -6px;
	}
	.riga {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-end;
		justify-content: space-between;
		gap: 12px 24px;
	}
	.nome {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 16px;
		min-width: 0;
	}
	.titolone {
		transition:
			filter 0.3s,
			color 0.3s;
	}
	.corso:hover .titolone {
		color: var(--corso);
		filter: blur(2px);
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
	.numeri {
		margin: 0;
		font-size: 16px;
		color: #ababab;
	}
	.immagini {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 24px;
	}
	.immagini :global(img) {
		display: block;
		width: 100%;
		height: auto;
		aspect-ratio: 3 / 2;
		object-fit: cover;
		background: #161616;
	}
	.laboratorio {
		padding: 40px var(--margine) 72px;
		border-top: 2px solid #fff;
	}
	.sezione {
		margin: 0 0 36px;
		font-size: 60px;
		font-weight: 400;
		line-height: 1;
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	.info :global(h5) {
		margin: 24px 0 4px;
		font-size: 14px;
		font-weight: 400;
		color: #ababab;
		text-transform: lowercase;
	}
	.info :global(h5::first-letter) {
		text-transform: uppercase;
	}
	.info :global(h5:first-child) {
		margin-top: 0;
	}
	.info :global(ul) {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.info :global(p),
	.info :global(li) {
		margin: 0;
		font-size: 18px;
		font-weight: 500;
		line-height: 1.6;
	}
	.info :global(a:hover),
	footer a:hover {
		color: #ababab;
	}
	footer {
		padding: 24px var(--margine) 40px;
		border-top: 1px solid #4a4a4a;
		font-size: 15px;
		color: #ababab;
	}
	footer a {
		color: #fff;
	}
	@media (max-width: 640px) {
		.apertura {
			padding-top: 24px;
			padding-bottom: 36px;
		}
		.corso {
			gap: 16px;
			padding-top: 24px;
			padding-bottom: 32px;
		}
		.numeri {
			font-size: 15px;
		}
		.immagini {
			gap: 8px;
		}
		.immagini :global(img) {
			aspect-ratio: 1;
		}
		.laboratorio {
			padding-top: 28px;
			padding-bottom: 48px;
		}
		.sezione {
			margin-bottom: 24px;
			font-size: 40px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.titolone {
			transition: none;
		}
	}
</style>
