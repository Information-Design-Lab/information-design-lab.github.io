import { caricaCorsi, scheda } from '$lib/server/contenuti';
import { caricaHome } from '$lib/server/home';

// The projects on the home page, in this order: the last part of their address.
// To change the selection, edit this list.
const SELEZIONE = [
	'tiriamo-le-fila',
	'vapor',
	'sottosale',
	'autopoiesi',
	'in-vacui',
	'permesso-negato',
	'marginalia',
	'mezz-aria',
	'microbioma',
	'xyz',
	'bestiario-dell-adriatico',
	'forme-fragili'
];

export async function load() {
	const [{ breve }, corsi] = await Promise.all([caricaHome(), caricaCorsi()]);
	const progetti = corsi.flatMap(({ titolo, slug, progetti }) =>
		progetti.map((p) => ({ ...scheda(p), slug: p.slug, corso: { titolo, slug } }))
	);
	return {
		breve,
		totale: progetti.length,
		// A project that is no longer in Sanity is left out.
		selezione: SELEZIONE.map((slug) => progetti.find((p) => p.slug === slug)).filter(Boolean)
	};
}
