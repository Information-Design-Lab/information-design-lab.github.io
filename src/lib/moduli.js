// Sanity stores the modules as "data" and "experience": these are the names
// shown to visitors, and the ones used in the addresses.
export const NOMI_MODULI = { data: 'Data visualization', experience: 'Information experience' };
export const CHIAVI_MODULI = { data: 'data-visualization', experience: 'information-experience' };

// Who teaches each module, from a year on: a new course has the teachers of the last
// entry. When they change, add an entry with the year. Before the first one, no names.
const DOCENTI = [{ dal: 2024, data: 'Giorgio Uboldi', experience: 'Marco Luitprandi' }];

export const docenteDi = (modulo, anno) =>
	DOCENTI.findLast((d) => d.dal <= Number(anno))?.[modulo] ?? null;
