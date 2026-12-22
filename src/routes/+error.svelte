<script>
	import { base } from '$app/paths';
	import { page } from '$app/stores';

	const manca = $derived($page.status === 404);
</script>

<!-- On the published site this page has no data, so it has no menus: just the way back. -->
<main>
	<div class="pannello">
		<h1>{manca ? 'Questa pagina non esiste' : 'Qualcosa non ha funzionato'}</h1>
		<p>
			{manca ? "L'indirizzo potrebbe essere cambiato." : 'Riprova tra poco.'}
			Puoi ripartire <a href="{base}/" data-sveltekit-reload>dalla home</a> o
			<a href="{base}/progetti" data-sveltekit-reload>da tutti i progetti</a>.
		</p>
	</div>
</main>

<style>
	main {
		padding-top: var(--margine);
	}
	.pannello {
		max-width: 720px;
		padding-top: 12px;
	}
	h1 {
		font-weight: 600;
	}
	p {
		margin: 4px 0 0;
	}
</style>
