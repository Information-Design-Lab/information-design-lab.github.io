<script>
	import { base } from '$app/paths';
	import { PortableText } from '@portabletext/svelte';
	import { stileCorso } from '$lib/colore';
	import { createSquareAtMouse } from '$lib/cursorEffect.js';
	import Crediti from '$lib/components/Crediti.svelte';
	import Immagine from '$lib/components/Immagine.svelte';

	const { data } = $props();

	function quadrati(event) {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		createSquareAtMouse(event.clientX, event.clientY);
	}
</script>

<div class="pagina">
	<main>
		<!-- svelte-ignore a11y_no_static_element_interactions -->
		<div class="testata" onmousemove={quadrati}>
			<h1 class="visually-hidden">Information design lab</h1>
			<div class="apertura"><PortableText value={data.breve} /></div>
			<a class="pulsante" href="{base}/laboratorio">Come è strutturato il laboratorio</a>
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
	</main>

	<Crediti testo={data.crediti} />
</div>

<style>
	.testata {
		display: flex;
		flex-direction: column;
		gap: 32px;
		padding: 40px var(--margine) 56px;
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
	.pulsante {
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
		min-height: 44px;
		padding: 0 20px;
		border: 1px solid #fff;
		border-radius: 99px;
		color: #fff;
		font-size: 16px;
		font-weight: 500;
		text-decoration: none;
	}
	.pulsante:hover {
		background: #fff;
		color: #000;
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
	@media (max-width: 640px) {
		.testata {
			gap: 24px;
			padding-top: 24px;
			padding-bottom: 40px;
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
	}
	@media (prefers-reduced-motion: reduce) {
		.titolone {
			transition: none;
		}
	}
</style>
