import { caricaCorsi, scheda } from '$lib/server/contenuti';
import { caricaHome } from '$lib/server/home';

// Digital projects to show before the others, where the first covers say little.
const DIGITALI = ['vapor', 'xyz'];

/** Four projects that show what a course is about: installations and digital ones, mixed. */
function anteprime(progetti) {
	const fisici = progetti.filter((p) => p.moduli.includes('experience'));
	const digitali = progetti
		.filter((p) => !p.moduli.includes('experience'))
		.sort((a, b) => DIGITALI.includes(b.slug) - DIGITALI.includes(a.slug));
	const scelti = progetti.flatMap((_, i) => [fisici[i], digitali[i]]);
	return scelti.filter((p) => p?.copertina).slice(0, 4);
}

export async function load() {
	const [{ breve }, corsi] = await Promise.all([caricaHome(), caricaCorsi()]);
	return {
		breve,
		corsi: corsi.map((c) => ({
			titolo: c.titolo,
			anno: c.anno,
			slug: c.slug,
			progetti: c.progetti.length,
			anteprime: anteprime(c.progetti).map(scheda)
		}))
	};
}
