/** A text in the form used in the addresses, and to compare what is typed in a search. */
export const slugify = (testo) =>
	testo
		.normalize('NFD')
		.replace(/[\u0300-\u036f]/g, '')
		.replace(/ß/g, 'ss')
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-|-$/g, '');
