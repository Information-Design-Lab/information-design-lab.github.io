<script>
	// What a visitor needs to know about the module or the archive behind a project.
	import { base } from '$app/paths';
	import { PortableText } from '@portabletext/svelte';
	import { CHIAVI_MODULI, NOMI_MODULI } from '$lib/moduli';

	const { nota, corso } = $props();
	const ancora = $derived(CHIAVI_MODULI[nota.modulo] ?? nota.slug);
	let testo = $state(null);
	let intero = $state(false);
	let tagliato = $state(false);

	$effect(() => {
		nota;
		intero = false;
		const misura = () => {
			if (testo && !intero) tagliato = !nota.modulo && testo.scrollHeight > testo.clientHeight + 2;
		};
		misura();
		addEventListener('resize', misura);
		return () => removeEventListener('resize', misura);
	});
</script>

<aside>
	<h2>{nota.modulo ? `Il modulo ${NOMI_MODULI[nota.modulo]}` : `L’archivio: ${nota.nome}`}</h2>
	<div class="testo" class:intero={intero || nota.modulo} bind:this={testo}>
		<PortableText value={[...nota.testo, ...nota.crediti, ...nota.grazie]} />
	</div>
	{#if tagliato}
		<button type="button" aria-expanded={intero} onclick={() => (intero = !intero)}>
			{intero ? 'Mostra meno' : 'Leggi tutto'}
		</button>
	{/if}
	<a href="{base}/corsi/{corso.slug}#{ancora}">
		{nota.modulo ? 'Vedi tutti i progetti del modulo' : 'Vedi tutti i progetti su questo archivio'}
	</a>
</aside>

<style>
	aside {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 10px;
		max-width: 680px;
		margin-top: 36px;
		padding-top: 20px;
		border-top: 1px solid #4a4a4a;
	}
	h2 {
		margin: 0;
		font-size: 16px;
		font-weight: 600;
	}
	.testo {
		overflow: hidden;
		max-height: calc(16px * 1.45 * 6);
	}
	.testo.intero {
		max-height: none;
	}
	.testo :global(p) {
		margin: 0 0 10px;
		font-size: 16px;
		line-height: 1.45;
		color: #d0d0d0;
		text-wrap: pretty;
	}
	.testo :global(p:last-child) {
		margin-bottom: 0;
	}
	button,
	aside > a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0;
		border: 0;
		background: none;
		color: #fff;
		font-size: 16px;
		font-weight: 500;
		text-decoration: underline;
	}
	button:hover,
	aside > a:hover {
		color: var(--corso);
	}
</style>
