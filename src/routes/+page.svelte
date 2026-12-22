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

	<div class="griglia selezione">
		{#each data.selezione as progetto, i (progetto.percorso)}
			<SchedaProgetto {progetto} livello="h2" essenziale eager={i < 4} />
		{/each}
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
	.selezione {
		margin: clamp(32px, 11vh, 110px) 0 var(--spazio);
	}
</style>
