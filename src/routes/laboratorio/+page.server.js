import { riassunto } from '$lib/server/contenuti';
import { caricaHome } from '$lib/server/home';

export async function load() {
	const { introduzione, sezioni, info, crediti } = await caricaHome();
	return {
		introduzione,
		sezioni,
		info,
		crediti,
		meta: {
			titolo: 'Il laboratorio',
			descrizione: riassunto(introduzione.length ? introduzione : (sezioni[0]?.testo ?? []))
		}
	};
}
