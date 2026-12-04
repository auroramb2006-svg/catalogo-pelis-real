//Memoria de la app: lo que se guarda entre visitas
//Decisión: un objeto con arrays para vistas y favoritas y un objeto para las notas, porque así lo guardo todo junto en localStorage con un solo JSON.stringify y lo recupero con JSON.parse
let memoria = { vistas: [], favoritas: [], notas: {}, tema: "light" }

//Recuperar lo guardado al abrir la página
//Decisión: localStorage.getItem y comparo con null, porque la primera vez que entro no hay nada guardado y JSON.parse(null) no me daría la memoria vacía que quiero
function cargar() {
    const texto = localStorage.getItem("videoclub-v2")

    if (texto !== null) {
        memoria = JSON.parse(texto)
    }
}

const guardar = function () {
    localStorage.setItem("videoclub-v2", JSON.stringify(memoria))
}

//Saber si una peli está vista o es favorita
//Decisión: some, porque solo quiero true o false; uso some y no includes porque el id del data-id viene como texto y con == lo comparo aunque en el array sea número, y en favoritas guardo objetos y tengo que mirar peli.id
const esVista = (id) => memoria.vistas.some((x) => x == id)
const esFavorita = (id) => memoria.favoritas.some((peli) => peli.id == id)

//Añadir o quitar un id de una lista (vistas)
//Decisión: some para saber si ya está, filter para quitarlo y [...lista, id] para añadirlo, porque así devuelvo un array nuevo sin modificar el original
const alternar = (lista, id) => {
    if (lista.some((x) => x == id)) {
        return lista.filter((x) => x != id)
    }
    else {
        return [...lista, id]
    }
}

//Añadir o quitar una peli de favoritas
//Decisión: lo mismo que alternar pero con la peli entera, porque la página de favoritas no llama a la API y necesita el título, la portada y la nota; al final guardo para que no se pierda al recargar
const alternarFavorita = (peli) => {
    if (esFavorita(peli.id)) {
        memoria.favoritas = memoria.favoritas.filter((fav) => fav.id != peli.id)
    }
    else {
        memoria.favoritas = [...memoria.favoritas, peli]
    }
    guardar()
}

//Pasar los ids de género a su nombre
//Decisión: map sobre genre_ids y join(" · "), porque la API solo me da números y quiero un array del mismo tamaño con los nombres, que luego junto en un solo texto
const generos = {
    28: "Acción", 12: "Aventura", 16: "Animación", 35: "Comedia", 80: "Crimen",
    99: "Documental", 18: "Drama", 10751: "Familia", 14: "Fantasía", 36: "Historia",
    27: "Terror", 10402: "Música", 9648: "Misterio", 10749: "Romance",
    878: "Ciencia ficción", 10770: "Película de TV", 53: "Suspense", 10752: "Bélica", 37: "Western"
}

const nombresGeneros = (peli) => peli.genre_ids.map((id) => generos[id]).join(" · ")

//Cambiar entre tema claro y oscuro
//Decisión: click en el botón y dataset.bsTheme en el body, porque Bootstrap cambia todos los colores con el atributo data-bs-theme; lo guardo en memoria para que se mantenga al cambiar de página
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
