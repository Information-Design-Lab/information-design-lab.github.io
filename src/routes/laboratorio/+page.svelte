<script>
	import { PortableText } from '@portabletext/svelte';
	import Crediti from '$lib/components/Crediti.svelte';
	import Prosa from '$lib/components/Prosa.svelte';

	const { data } = $props();
</script>

<div class="pagina">
	<main>
		<div class="testata">
			<h1 class="titolone">Il laboratorio</h1>
			{#if data.introduzione.length}
				<Prosa apertura={data.introduzione} />
			{/if}
		</div>

		{#if data.sezioni.length}
			<div class="colonne sezioni">
				{#each data.sezioni as { titolo, testo }}
					<section>
						<h2>{titolo}</h2>
						<Prosa {testo} />
					</section>
				{/each}
			</div>
		{/if}

		<div class="info">
			{#each data.info as { titolo, testo }}
				<section>
					{#if titolo}<h2>{titolo}</h2>{/if}
					<PortableText value={testo} />
				</section>
			{/each}
		</div>
	</main>

	<Crediti testo={data.crediti} />
</div>

<style>
	.testata {
		display: flex;
		flex-direction: column;
		gap: 48px;
		padding: 40px var(--margine) 64px;
	}
	.sezioni {
		row-gap: 56px;
		padding: 40px var(--margine) 72px;
		border-top: 2px solid #fff;
	}
	.sezioni h2 {
		margin: 0 0 24px;
		font-size: 44px;
		font-weight: 400;
		line-height: 1.05;
		letter-spacing: -0.03em;
		text-transform: uppercase;
	}
	.info {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr));
		gap: 28px 24px;
		padding: 40px var(--margine) 72px;
		border-top: 2px solid #fff;
	}
	/* These titles are written in capitals in Sanity. */
	.info h2 {
		margin: 0 0 4px;
		font-size: 14px;
		font-weight: 400;
		color: #ababab;
		text-transform: lowercase;
	}
	.info h2::first-letter {
		text-transform: uppercase;
	}
	.info :global(ul) {
		margin: 0;
		padding: 0;
		list-style: none;
	}
	.info :global(p),
	.info :global(li) {
		margin: 0;
		font-size: 18px;
		font-weight: 500;
		line-height: 1.6;
	}
	.info :global(a:hover) {
		color: #ababab;
	}
	@media (max-width: 640px) {
		.testata {
			gap: 28px;
			padding-top: 24px;
			padding-bottom: 40px;
		}
		.sezioni,
		.info {
			padding-top: 28px;
			padding-bottom: 48px;
		}
		.sezioni {
			row-gap: 40px;
		}
		.sezioni h2 {
			margin-bottom: 16px;
			font-size: 28px;
		}
	}
</style>
