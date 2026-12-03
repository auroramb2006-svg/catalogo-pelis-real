let memoria = { vistas: [], favoritas: [], notas: {}, tema: "light" }

function cargar() {
    const texto = localStorage.getItem("videoclub-v2")

    if (texto !== null) {
        memoria = JSON.parse(texto)
    }
}

const guardar = function () {
    localStorage.setItem("videoclub-v2", JSON.stringify(memoria))
}

const esVista = (id) => memoria.vistas.some((x) => x == id)
const esFavorita = (id) => memoria.favoritas.some((peli) => peli.id == id)

const alternar = (lista, id) => {
    if (lista.some((x) => x == id)) {
        return lista.filter((x) => x != id)
    }
    else {
        return [...lista, id]
    }
}

const alternarFavorita = (peli) => {
    if (esFavorita(peli.id)) {
        memoria.favoritas = memoria.favoritas.filter((fav) => fav.id != peli.id)
    }
    else {
        memoria.favoritas = [...memoria.favoritas, peli]
    }
    guardar()
}

const generos = {
    28: "Acción", 12: "Aventura", 16: "Animación", 35: "Comedia", 80: "Crimen",
    99: "Documental", 18: "Drama", 10751: "Familia", 14: "Fantasía", 36: "Historia",
    27: "Terror", 10402: "Música", 9648: "Misterio", 10749: "Romance",
    878: "Ciencia ficción", 10770: "Película de TV", 53: "Suspense", 10752: "Bélica", 37: "Western"
}

const nombresGeneros = (peli) => peli.genre_ids.map((id) => generos[id]).join(" · ")

const btnTema = document.querySelector("#btn-tema")

btnTema.addEventListener("click", function () {
    if (memoria.tema == "light") {
        memoria.tema = "dark"
    }
    else {
        memoria.tema = "light"
    }
    guardar()
    document.body.dataset.bsTheme = memoria.tema
})

cargar()
document.body.dataset.bsTheme = memoria.tema
