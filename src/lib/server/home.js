import { client } from '$lib/sanityClient';
import { getHome } from '$lib/sanityQueries';
import { NOMI_MODULI } from '$lib/moduli';
import { conApertura, testoDi } from './testo';

const TITOLO = /^h[1-6]$/;
// How the text refers to the modules when it has no headings of its own.
const MODULI = [
	[/^.{0,20}modulo\s+["“«]data visualization/i, NOMI_MODULI.data],
	[/^.{0,20}modulo\s+["“«]information (design|experience)/i, NOMI_MODULI.experience]
];

/** Splits a text at its headings. What comes before the first one has no title. */
function sezioni(blocks) {
	const out = [{ titolo: null, testo: [] }];
	for (const block of blocks) {
		if (TITOLO.test(block.style)) out.push({ titolo: testoDi(block).trim(), testo: [] });
		else out.at(-1).testo.push(block);
	}
	return out.filter((s) => s.titolo || s.testo.length);
}

/** Without headings, every paragraph that introduces a module gets the module's name. */
function sezioniModuli(blocks) {
	if (blocks.some((b) => TITOLO.test(b.style))) return sezioni(blocks);
	return sezioni(
		blocks.flatMap((b) => {
			const nome = MODULI.find(([frase]) => frase.test(testoDi(b)))?.[1];
			const titolo = { _type: 'block', style: 'h2', children: [{ _type: 'span', text: nome }] };
			return nome ? [titolo, b] : [b];
		})
	);
}

/**
 * The home document in Sanity feeds two pages: its opening is the short text of the
 * home page, the rest explains the lab in its own page. In "info", the h6 lines are
 * the credits of the site.
 */
export async function caricaHome() {
	const home = await client.fetch(getHome());
	const pieni = (blocks) => (blocks ?? []).filter((b) => testoDi(b).trim());
	const { apertura, testo } = conApertura(pieni(home.descrizione));
	const info = pieni(home.info);
	const [prima, ...altre] = sezioniModuli(testo);
	return {
		breve: apertura,
		introduzione: prima && !prima.titolo ? prima.testo : [],
		sezioni: prima?.titolo ? [prima, ...altre] : altre,
		info: sezioni(info.filter((b) => b.style !== 'h6')),
		crediti: info.filter((b) => b.style === 'h6')
	};
}
