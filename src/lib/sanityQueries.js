export const getHome = () => {
    return `*[_type == "home"][0]{
        descrizione,
        info
    }`
};

export const getCorsi = () => {
    return `*[_type=="corso"]{
        _id,titolo,anno,colore,slug
      } `
};

// Every course with its groups and their projects, in one request.
export const getContenuti = () => {
    return `*[_type == "corso"] | order(anno desc){
        _id,
        titolo,
        anno,
        colore,
        "slug": slug.current,
        descrizione,
        "gruppi": *[_type == "gruppo" && corso._ref == ^._id] | order(nome asc){
            _id,
            nome,
            "slug": slug.current,
            descrizione,
            studenti[]->{_id, nome, cognome},
            "progetti": *[_type == "progetto" && gruppo._ref == ^._id]{
                _id,
                titolo,
                "slug": slug.current,
                descrizione,
                modulo,
                tipologia,
                video,
                link,
                immagini[]{..., "dimensioni": asset->metadata.dimensions{width, height}},
                studenti[]->{_id, nome, cognome}
            }
        }
    }`
};
