// Helpers for the texts that come from Sanity. Courses and groups use rich text
// blocks, projects a plain string: everything is turned into blocks here.

const LEAD_MAX = 420;
const LEAD_MIN = 80;

export const testoDi = (block) => (block.children ?? []).map((c) => c.text ?? '').join('');

export const slugify = (testo) =>
	testo
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/ß/g, 'ss')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');

export const daStringa = (testo) =>
	(testo ?? '')
		.split(/\n+/)
		.map((t) => t.trim())
		.filter(Boolean)
		.map((text, i) => ({
			_type: 'block',
			_key: `p${i}`,
			style: 'normal',
			markDefs: [],
			children: [{ _type: 'span', _key: `s${i}`, marks: [], text }]
		}));

/** Separates the thanks and the module's credit line from the main text. */
export function separa(blocks) {
	const out = { testo: [], grazie: [], crediti: [] };
	for (const block of blocks ?? []) {
		const t = testoDi(block).trim();
		if (!t) continue;
		if (/^si ringrazia/i.test(t)) out.grazie.push(block);
		else if (/^modulo coordinato/i.test(t)) out.crediti.push(block);
		else out.testo.push(block);
	}
	return out;
}

/** First paragraph as opening text. If it is very long, only its first sentence. */
export function conApertura(blocks) {
	const [primo, ...altri] = blocks;
	if (!primo) return { apertura: [], testo: [] };
	if (testoDi(primo).length <= LEAD_MAX) return { apertura: [primo], testo: altri };

	let letti = 0;
	for (const [i, span] of primo.children.entries()) {
		for (const fine of (span.text ?? '').matchAll(/[.!?]\s+(?=\p{Lu})/gu)) {
			if (letti + fine.index < LEAD_MIN) continue;
			const taglio = fine.index + 1;
			const prima = { ...span, text: span.text.slice(0, taglio) };
			const dopo = { ...span, _key: `${span._key}b`, text: span.text.slice(taglio).trimStart() };
			return {
				apertura: [{ ...primo, children: [...primo.children.slice(0, i), prima] }],
				testo: [
					{ ...primo, _key: `${primo._key}b`, children: [dopo, ...primo.children.slice(i + 1)] },
					...altri
				]
			};
		}
		letti += (span.text ?? '').length;
	}
	return { apertura: [primo], testo: altri };
}
