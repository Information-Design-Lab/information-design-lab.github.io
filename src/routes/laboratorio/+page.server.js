import { riassunto } from '$lib/server/contenuti';
import { caricaHome } from '$lib/server/home';

export async function load() {
	const { breve } = await caricaHome();
	return { meta: { titolo: 'Il laboratorio', descrizione: riassunto(breve) } };
}
