import { error } from '@sveltejs/kit';
import { caricaCorsi, riassunto, scheda } from '$lib/server/contenuti';

export async function load({ params }) {
	const corso = (await caricaCorsi()).find((c) => c.slug === params.slug);
	if (!corso) error(404, 'Corso non trovato');

	return {
		corso: { ...corso, progetti: corso.progetti.map(scheda) },
		meta: {
			titolo: `${corso.titolo} ${corso.anno}`,
			descrizione: riassunto(corso.descrizione.apertura),
			immagine: corso.progetti[0]?.copertina?.src
		}
	};
}
