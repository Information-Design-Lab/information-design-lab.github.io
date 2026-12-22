<script>
	/**
	 * The cover of a project. Its title and students appear over it, under the mouse or
	 * when it is reached with the keyboard. Touch screens have no hover: there the title
	 * is below.
	 */
	import { base } from '$app/paths';
	import Foto from './Foto.svelte';

	const { progetto, livello = 'h3', eager = false } = $props();

	const studenti = $derived(progetto.studenti.join(', '));
</script>

<a href="{base}{progetto.percorso}">
	<Foto
		immagine={progetto.copertina}
		alt=""
		etichetta={progetto.titolo}
		sotto={studenti}
		sizes="(max-width: 1000px) 75vw, 38vw"
		{eager}
	/>
	<div class="sotto">
		<svelte:element this={livello}>{progetto.titolo}</svelte:element>
		<p class="visually-hidden">{studenti}</p>
	</div>
</a>

<style>
	a,
	a:hover {
		position: relative;
		color: inherit;
		text-decoration: none;
	}
	a:focus-visible {
		border-radius: var(--raggio);
	}
	.sotto {
		padding: 8px 8px 14px;
		overflow-wrap: anywhere;
	}
	/* Where the title is over the picture, here it is only for screen readers. */
	@media (hover: hover) {
		.sotto {
			position: absolute;
			width: 1px;
			height: 1px;
			padding: 0;
			overflow: hidden;
			clip-path: inset(50%);
		}
	}
</style>
