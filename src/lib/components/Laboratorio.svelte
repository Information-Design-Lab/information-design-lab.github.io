<script>
	// How the lab is structured: shown in the menu and, for direct links, in its own page.
	import { PortableText } from '@portabletext/svelte';
	import Voce from './Voce.svelte';

	const { laboratorio } = $props();
</script>

<Voce titolo="Il laboratorio">
	<PortableText value={[...laboratorio.breve, ...laboratorio.introduzione]} />
</Voce>
{#each [...laboratorio.sezioni, ...laboratorio.info] as { titolo, testo }}
	<Voce titolo={titolo || 'Informazioni'}>
		<PortableText value={testo} />
	</Voce>
{/each}
