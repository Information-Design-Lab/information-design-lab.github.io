<script>
	import Laboratorio from '$lib/components/Laboratorio.svelte';

	const { data } = $props();
</script>

<!-- The site shows this in the menu: the page is for who arrives with a link. -->
<main class="respiro">
	<h1 class="visually-hidden">Il laboratorio</h1>
	<div class="affiancata">
		<div class="pannello"><Laboratorio laboratorio={data.laboratorio} /></div>
	</div>
</main>
