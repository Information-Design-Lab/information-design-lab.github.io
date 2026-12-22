<script>
	/**
	 * A row of buttons to choose one option, or none.
	 * With `tutti` the first button removes the choice, otherwise pressing the chosen one does.
	 */
	const { nome = '', opzioni, scelta, scegli, tutti = null, neutro = false } = $props();
</script>

<div class="gruppo" role="group" aria-label={nome ? `Filtra per ${nome}` : 'Filtra i progetti'}>
	{#if nome}<span class="nome">{nome}</span>{/if}
	{#if tutti !== null}
		<button type="button" aria-pressed={!scelta} onclick={() => scegli(null)}>Tutti {tutti}</button>
	{/if}
	{#each opzioni as { id, testo, quanti, stile } (id)}
		<button
			type="button"
			class:neutro
			style={stile}
			aria-pressed={scelta === id}
			onclick={() => scegli(tutti === null && scelta === id ? null : id)}
		>
			{testo}
			{quanti ?? ''}
		</button>
	{/each}
</div>

<style>
	.gruppo {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
	}
	.nome {
		font-size: 14px;
		color: #ababab;
	}
	.nome::first-letter {
		text-transform: uppercase;
	}
	button {
		min-height: 44px;
		padding: 0 20px;
		border: 1px solid var(--corso);
		border-radius: 99px;
		background: none;
		color: #fff;
		font-size: 16px;
		font-weight: 500;
	}
	.neutro {
		border-color: #6b6b6b;
	}
	button:hover {
		border-color: #fff;
	}
	button[aria-pressed='true'] {
		border-color: var(--corso);
		background: var(--corso);
		color: var(--corso-testo);
	}
	@media (max-width: 640px) {
		.gruppo {
			gap: 8px;
		}
		.nome {
			width: 100%;
		}
		button {
			padding: 0 14px;
			font-size: 15px;
		}
	}
</style>
