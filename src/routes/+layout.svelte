<script>
	import '../app.scss';
	import { page } from '$app/stores';
	import Header from '$lib/components/Header.svelte';

	const { children } = $props();

	const SITO = 'https://information-design-lab.github.io';
	const meta = $derived($page.data.meta ?? {});
	const titolo = $derived(
		meta.titolo ? `${meta.titolo} | Information design lab` : 'Information design lab'
	);
	const descrizione = $derived(
		meta.descrizione ||
			"Il laboratorio di Information Design è un corso del Master in Interaction Design dell'Università di San Marino che ha l'obiettivo di introdurre gli studenti ai concetti teorici e pratici relativi alla visualizzazione dei dati e delle informazioni."
	);
</script>

<svelte:head>
	<title>{titolo}</title>
	<meta name="description" content={descrizione} />
	<meta property="og:title" content={titolo} />
	<meta property="og:type" content="website" />
	<meta property="og:url" content="{SITO}{$page.url.pathname}" />
	<meta property="og:image" content={meta.immagine ?? `${SITO}/social-media.jpg`} />
	<meta property="og:description" content={descrizione} />
</svelte:head>

<div
	style="min-height: 100vh;"
	class="container-fluid p-0 p-sm-0 d-flex flex-column justify-content-between"
>
	<Header />
	{@render children()}
</div>
