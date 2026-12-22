<script>
	import '../app.scss';
	import { page } from '$app/stores';
	import Footer from '$lib/components/Footer.svelte';
	import Header from '$lib/components/Header.svelte';

	const { children, data } = $props();

	const SITO = 'https://information-design-lab.github.io';
	const meta = $derived($page.data.meta ?? {});
	const titolo = $derived(
		meta.titolo ? `${meta.titolo} | Information design lab` : 'Information design lab'
	);
	const descrizione = $derived(
		meta.descrizione ||
			"Il laboratorio di Information Design è un corso del Master in Interaction Design dell'Università di San Marino che ha l'obiettivo di introdurre gli studenti ai concetti teorici e pratici relativi alla visualizzazione dei dati e delle informazioni."
	);

	// Browsers can show the focus border after a touch, when a window opens or closes.
	// It is only useful with a keyboard.
	const tocco = (si) => document.documentElement.classList.toggle('tocco', si);
</script>

<svelte:window
	onpointerdown={(e) => tocco(e.pointerType === 'touch')}
	onkeydown={() => tocco(false)}
/>

<svelte:head>
	<title>{titolo}</title>
	<meta name="description" content={descrizione} />
	<meta property="og:title" content={titolo} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="{SITO}{$page.url.pathname}" />
	<meta property="og:image" content={meta.immagine ?? `${SITO}/social-media.jpg`} />
	<meta property="og:description" content={descrizione} />
</svelte:head>

<div class="sito">
	{#if data?.menu}<Header corsi={data.menu} laboratorio={data.laboratorio} />{/if}
	{@render children()}
	{#if data?.footer}<Footer {...data.footer} />{/if}
</div>

<style>
	.sito {
		display: flex;
		flex-direction: column;
		min-height: 100dvh;
	}
	.sito > :global(main) {
		flex: 1;
		padding-inline: var(--margine);
	}
</style>
