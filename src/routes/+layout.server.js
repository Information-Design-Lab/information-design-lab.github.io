import { caricaCorsi } from '$lib/server/contenuti';
import { caricaHome } from '$lib/server/home';

// What the menus and the footer show on every page.
export async function load() {
	const [corsi, { crediti, ...laboratorio }] = await Promise.all([caricaCorsi(), caricaHome()]);
	return {
		menu: corsi.map((c) => ({
			titolo: c.titolo,
			slug: c.slug,
			anno: c.anno,
			progetti: c.progetti.length,
			immagine: c.progetti.find((p) => p.copertina)?.copertina.piccola
		})),
		laboratorio,
		crediti
	};
}
