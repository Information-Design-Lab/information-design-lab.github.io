<script>
	import { afterNavigate } from '$app/navigation';
	import { base } from '$app/paths';
	import { PortableText } from '@portabletext/svelte';
	import { menu } from '$lib/menu.svelte.js';
	import { estrai, precedente, QUANTI, ricorda, ritrova } from '$lib/selezione';
	import SchedaProgetto from '$lib/components/SchedaProgetto.svelte';

	const { data } = $props();

	// The page is the same file for everyone, so the choice is made in the browser. Until
	// then there are empty tiles, to avoid showing some pictures and then replacing them.
	let scelti = $state.raw(precedente());

	afterNavigate(({ type }) => {
		const [apertura] = performance.getEntriesByType('navigation');
		const indietro = type === 'popstate' || (type === 'enter' && apertura?.type === 'back_forward');
		scelti = (indietro && ritrova(data.progetti)) || ricorda(estrai(data.progetti));
	});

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

	<div class="griglia selezione">
		{#if scelti}
			{#each scelti as progetto, i (progetto.percorso)}
				<SchedaProgetto {progetto} livello="h2" eager={i < 4} />
			{/each}
		{:else}
			{#each { length: Math.min(QUANTI, data.progetti.length) } as _}
				<div class="vuota" aria-hidden="true"></div>
			{/each}
			<noscript>
				{#each estrai(data.progetti) as progetto (progetto.percorso)}
					<SchedaProgetto {progetto} livello="h2" />
				{/each}
			</noscript>
		{/if}
	</div>
	<a class="pillola" href="{base}/progetti">
		Tutti i progetti
		<span class="spento">{data.totale}</span>
	</a>
</main>

<style>
	.breve {
		max-width: 38em;
		padding: 0 var(--lato);
		font-size: var(--corpo-grande);
	}
	/* On phones it starts where the pictures do. */
	@media (max-width: 640px) {
		.breve {
			padding: 0;
			font-size: 15px;
		}
	}
	.selezione {
		margin: clamp(32px, 11vh, 110px) 0 var(--spazio);
	}
	.vuota {
		aspect-ratio: 1;
		border-radius: var(--raggio);
		background: var(--barra);
	}
	/* Room for the title, which is under the picture on touch screens. */
	@media (hover: none) {
		.vuota {
			margin-bottom: calc(1.45em + 22px);
		}
	}
	noscript {
		display: contents;
	}
	@media (scripting: none) {
		.vuota {
			display: none;
		}
	}
</style>
