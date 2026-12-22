<script>
	// A row of buttons to choose one option. The first one, "Tutti", removes the choice.
	const { nome, opzioni, scelta, scegli, tutti } = $props();
</script>

{#snippet bottone(id, testo, quanti)}
	<button
		type="button"
		class="pillola"
		class:chiara={scelta === id}
		aria-pressed={scelta === id}
		onclick={() => scegli(id)}
	>
		{testo} <span>{quanti}</span>
	</button>
{/snippet}

<div class="gruppo" role="group" aria-label="Filtra per {nome}">
	<span class="nome">{nome}</span>
	{@render bottone(null, 'Tutti', tutti)}
	{#each opzioni as { id, testo, quanti } (id)}
		{@render bottone(id, testo, quanti)}
	{/each}
</div>

<style>
	.gruppo {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 6px;
	}
	.nome {
		min-width: 64px;
		padding-left: var(--lato);
		color: var(--spento);
	}
	.nome::first-letter {
		text-transform: uppercase;
	}
	button {
		width: auto;
		gap: 8px;
	}
	button span {
		opacity: 0.65;
	}
	@media (max-width: 640px) {
		.nome {
			width: 100%;
		}
	}
</style>
