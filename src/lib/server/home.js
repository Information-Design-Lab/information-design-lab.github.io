import { dev } from '$app/environment';
import { client } from '$lib/sanityClient';
import { getHome } from '$lib/sanityQueries';
import { NOMI_MODULI } from '$lib/moduli';
import { conApertura, pieni, testoDi } from './testo';

const TITOLO = /^h[1-6]$/;
// How the text refers to the modules when it has no headings of its own.
const MODULI = [
	[/^.{0,20}modulo\s+["“«]data visualization/i, NOMI_MODULI.data],
	[/^.{0,20}modulo\s+["“«]information (design|experience)/i, NOMI_MODULI.experience]
];

// In Sanity some titles are written in capitals.
const normale = (t) => (t === t.toUpperCase() ? t.slice(0, 1) + t.slice(1).toLowerCase() : t);

/** Splits a text at its headings. What comes before the first one has no title. */
function sezioni(blocks) {
	const out = [{ titolo: null, testo: [] }];
	for (const block of blocks) {
		if (TITOLO.test(block.style)) out.push({ titolo: normale(testoDi(block).trim()), testo: [] });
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

/** Puts a bracket left just outside a link, as in "[UNIRSM (San Marino])", back inside it. */
function chiudiParentesi(block) {
	const children = (block.children ?? []).map((c) => ({ ...c }));
	children.forEach((c, i) => {
		const dopo = children[i + 1];
		const aperta = c.text?.lastIndexOf('(') > c.text?.lastIndexOf(')');
		if (!c.marks?.length || !aperta || !dopo?.text?.startsWith(')')) return;
		c.text += ')';
		dopo.text = dopo.text.slice(1);
	});
	return { ...block, children: children.filter((c) => c.text !== '') };
}

/**
 * The footer is a single line: the lists keep their title (the teachers), all the
 * other lines (the degree, the university) follow one another without titles.
 */
const perFooter = (sezioni) => ({
	elenchi: sezioni
		.map((s) => ({ ...s, testo: s.testo.filter((b) => b.listItem) }))
		.filter((s) => s.testo.length),
	righe: sezioni.flatMap((s) => s.testo.filter((b) => !b.listItem))
});

/**
 * The home document in Sanity feeds two pages: its opening is the short text of the
 * home page, the rest explains the lab in the menu. In "info", the h6 lines are
 * the credits of the site.
 */
let cache;
export function caricaHome() {
	// Every page needs it: while building, they share one request.
	if (dev || !cache) cache = client.fetch(getHome()).then(prepara);
	return cache;
}

function prepara(home) {
	const { apertura, testo } = conApertura(pieni(home.descrizione));
	const info = pieni(home.info).map(chiudiParentesi);
	const dati = sezioni(info.filter((b) => b.style !== 'h6'));
	const [prima, ...altre] = sezioniModuli(testo);
	return {
		breve: apertura,
		introduzione: prima && !prima.titolo ? prima.testo : [],
		sezioni: prima?.titolo ? [prima, ...altre] : altre,
		info: dati,
		footer: { ...perFooter(dati), crediti: info.filter((b) => b.style === 'h6') }
	};
}
