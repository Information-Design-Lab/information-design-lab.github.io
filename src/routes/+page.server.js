import { caricaCorsi, scheda } from '$lib/server/contenuti';
import { caricaHome } from '$lib/server/home';

// The projects on the home page, in this order: the last part of their address.
// To change the selection, edit this list. A new course doesn't need to be here: until
// one of its projects is, its first ones are shown before the others.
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

const NUOVI = 4;

export async function load() {
	const [{ breve }, corsi] = await Promise.all([caricaHome(), caricaCorsi()]);
	const progetti = corsi.flatMap(({ titolo, slug, progetti }) =>
		progetti.map((p) => ({ ...scheda(p), slug: p.slug, corso: { titolo, slug } }))
	);
	const scelti = SELEZIONE.map((slug) => progetti.find((p) => p.slug === slug)).filter(Boolean);
	const nuovi = corsi
		.filter((c) => !scelti.some((p) => p.corso.slug === c.slug))
		.flatMap((c) => progetti.filter((p) => p.corso.slug === c.slug && p.copertina).slice(0, NUOVI));
	return {
		breve,
		totale: progetti.length,
		selezione: [...nuovi, ...scelti]
	};
}
