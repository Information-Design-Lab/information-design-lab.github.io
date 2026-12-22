<script>
	/**
	 * A row of buttons to choose one option, or none.
	 * With `tutti` the first button removes the choice, otherwise pressing the chosen one does.
	 */
	const { nome = '', opzioni, scelta, scegli, tutti = null } = $props();
</script>

<div class="gruppo" role="group" aria-label={nome ? `Filtra per ${nome}` : 'Filtra i progetti'}>
	{#if nome}<span class="nome">{nome}</span>{/if}
	{#if tutti !== null}
		<button
			type="button"
			class="pillola"
			class:chiara={!scelta}
			aria-pressed={!scelta}
			onclick={() => scegli(null)}
		>
			Tutti <span>{tutti}</span>
		</button>
	{/if}
	{#each opzioni as { id, testo, quanti } (id)}
		<button
			type="button"
			class="pillola"
			class:chiara={scelta === id}
			aria-pressed={scelta === id}
			onclick={() => scegli(tutti === null && scelta === id ? null : id)}
		>
			{testo}
			{#if quanti !== undefined}<span>{quanti}</span>{/if}
		</button>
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
