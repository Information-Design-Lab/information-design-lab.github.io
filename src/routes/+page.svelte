<script>
	import { base } from '$app/paths';
	import { PortableText } from '@portabletext/svelte';
	import { menu } from '$lib/menu.svelte.js';
	import SchedaProgetto from '$lib/components/SchedaProgetto.svelte';

	const { data } = $props();

	function apriLaboratorio(event) {
		event.preventDefault();
		menu.aperto = 'laboratorio';
	}
</script>

<main class="respiro">
	<h1 class="visually-hidden">Information design lab</h1>
	<div class="griglia">
		<div class="mezza breve">
			<PortableText value={data.breve} />
			<a href="{base}/laboratorio" onclick={apriLaboratorio}>Scopri il laboratorio</a>
		</div>
	</div>

	{#each data.corsi as corso, i (corso.slug)}
		<section>
			<a class="pillola" href="{base}/corsi/{corso.slug}">
				<h2>{corso.titolo}</h2>
				<span class="spento">{corso.progetti} progetti</span>
				<span class="anno">{corso.anno}</span>
				<svg aria-hidden="true" width="7" height="10" viewBox="0 0 7 10" fill="currentColor"
					><path d="M0 0v10l7-5z" /></svg
				>
			</a>
			<div class="griglia">
				{#each corso.anteprime as progetto (progetto.percorso)}
					<SchedaProgetto {progetto} eager={i === 0} />
				{/each}
			</div>
		</section>
	{/each}
</main>

<style>
	.breve {
		max-width: 34em;
		padding: 0 var(--lato);
		font-size: clamp(18px, 1.7vw, 24px);
		line-height: 1.35;
		letter-spacing: -0.005em;
	}
	section {
		display: grid;
		gap: var(--spazio);
		margin-top: clamp(24px, 6vh, 56px);
	}
	/* The title and the year of the course are the largest text of the page. */
	section > a {
		display: grid;
		grid-template-columns: repeat(4, minmax(0, 1fr));
		gap: var(--spazio);
		padding: 14px 0;
		border-radius: 32px;
	}
	section > a > * {
		grid-row: 1;
		margin-inline: var(--lato);
	}
	h2,
	.anno {
		font-size: clamp(22px, 2.2vw, 32px);
		font-weight: 600;
		line-height: 1.15;
		letter-spacing: -0.01em;
	}
	h2 {
		grid-column: 1 / 3;
	}
	/* The year and the arrow share the last column. */
	.anno {
		grid-column: 4;
	}
	section > a > .spento {
		grid-column: 3;
	}
	svg {
		grid-column: 4;
		justify-self: end;
		color: var(--spento);
	}
	@media (max-width: 1000px) {
		section > a {
			grid-template-columns: minmax(0, 1fr) auto auto;
			gap: 2px 14px;
			padding: 12px var(--lato);
			border-radius: 26px;
		}
		section > a > * {
			grid-column: auto;
			margin: 0;
		}
		section > a > .spento {
			grid-row: 2;
			grid-column: 1;
		}
		section > a > .anno {
			grid-column: 2;
		}
		section > a > svg {
			grid-column: 3;
		}
	}
</style>
