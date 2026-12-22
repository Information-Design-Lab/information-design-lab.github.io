<script>
	import { afterNavigate, replaceState } from '$app/navigation';
	import { CHIAVI_MODULI, NOMI_MODULI } from '$lib/moduli';
	import Filtro from '$lib/components/Filtro.svelte';
	import SchedaProgetto from '$lib/components/SchedaProgetto.svelte';

	const { data } = $props();

	let modulo = $state(null);
	let corso = $state(null);

	const conModulo = (p, id) => !id || p.moduli.includes(id);
	const conCorso = (p, slug) => !slug || p.corso.slug === slug;
	const conta = (m, c) => data.progetti.filter((p) => conModulo(p, m) && conCorso(p, c)).length;

	const visibili = $derived(
		data.progetti.filter((p) => conModulo(p, modulo) && conCorso(p, corso))
	);
	// Each filter counts the projects it would show together with the other one.
	const moduli = $derived(
		Object.entries(NOMI_MODULI).map(([id, testo]) => ({ id, testo, quanti: conta(id, corso) }))
	);
	const corsi = $derived(
		data.corsi.map((c) => ({
			id: c.slug,
			testo: c.titolo,
			quanti: conta(modulo, c.slug)
		}))
	);

	// The filters are kept in the address, so they can be linked to and survive going back.
	afterNavigate(() => {
		const parametri = new URLSearchParams(location.search);
		const chiave = parametri.get('modulo');
		modulo = Object.keys(CHIAVI_MODULI).find((id) => CHIAVI_MODULI[id] === chiave) ?? null;
		corso = data.corsi.find((c) => c.slug === parametri.get('corso'))?.slug ?? null;
	});

	function filtra(nuovo) {
		if ('modulo' in nuovo) modulo = nuovo.modulo;
		if ('corso' in nuovo) corso = nuovo.corso;
		const parametri = new URLSearchParams();
		if (modulo) parametri.set('modulo', CHIAVI_MODULI[modulo]);
		if (corso) parametri.set('corso', corso);
		replaceState(parametri.size ? `?${parametri}` : location.pathname, {});
	}
</script>

<main class="respiro">
	<div class="griglia testata">
		<h1 class="pillola">Progetti <span class="spento">{visibili.length}</span></h1>
		<div class="filtri">
			<Filtro
				nome="modulo"
				tutti={conta(null, corso)}
				opzioni={moduli}
				scelta={modulo}
				scegli={(id) => filtra({ modulo: id })}
			/>
			<Filtro
				nome="corso"
				tutti={conta(modulo, null)}
				opzioni={corsi}
				scelta={corso}
				scegli={(id) => filtra({ corso: id })}
			/>
		</div>
	</div>
	<div class="griglia">
		{#each visibili as progetto, i (progetto.percorso)}
			<SchedaProgetto {progetto} livello="h2" eager={i < 4} />
		{/each}
	</div>
</main>

<style>
	.testata {
		align-items: start;
		margin-bottom: 32px;
	}
	.filtri {
		display: grid;
		grid-column: span 3;
		gap: 8px;
	}
	@media (max-width: 1000px) {
		.testata > * {
			grid-column: 1 / -1;
		}
		.filtri {
			gap: 16px;
		}
	}
</style>
