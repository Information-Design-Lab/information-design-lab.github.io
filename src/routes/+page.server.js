import { caricaCorsi, scheda } from '$lib/server/contenuti';
import { caricaHome } from '$lib/server/home';

// Digital projects to show in place of the first one, when its cover says little.
const DIGITALI = ['vapor'];

/** Three projects that show what a course is about: installations and digital ones, mixed. */
function anteprime(progetti) {
	const fisici = progetti.filter((p) => p.moduli.includes('experience'));
	const digitali = progetti
		.filter((p) => !p.moduli.includes('experience'))
		.sort((a, b) => DIGITALI.includes(b.slug) - DIGITALI.includes(a.slug));
	const scelti = [fisici[0], digitali[0], fisici[1], ...fisici.slice(2), ...digitali.slice(1)];
	return scelti.filter((p) => p?.copertina).slice(0, 3);
}

export async function load() {
	const [home, corsi] = await Promise.all([caricaHome(), caricaCorsi()]);
	return {
		breve: home.breve,
		crediti: home.crediti,
		corsi: corsi.map((c) => ({
			titolo: c.titolo,
			anno: c.anno,
			slug: c.slug,
			colore: c.colore,
			progetti: c.progetti.length,
			studenti: c.studenti.length,
			anteprime: anteprime(c.progetti).map((p) => scheda(p).copertina)
		}))
	};
}
