// ===== COMÚN A LAS DOS PANTALLAS (index.html y favoritos.html) =====
 
// ===== MEMORIA (localStorage) =====
// Decisión: localStorage con JSON, porque los favoritos tienen que seguir ahí al recargar
// o al cambiar de pantalla (y no sessionStorage, porque se borra al cerrar la pestaña)
let memoria = { vistas: [], favoritas: [], notas: {}, tema: "dark" }
 
function cargar() {
    const texto = localStorage.getItem("videoclub-v2")
 
    // si todavía no hay nada guardado, me quedo con la memoria vacía de arriba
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
 
// Decisión: en favoritas guardo la peli entera (y no solo el id), porque así
// favoritos.html puede pintarlas sin volver a llamar a la API
const alternarFavorita = (peli) => {
    if (esFavorita(peli.id)) {
        memoria.favoritas = memoria.favoritas.filter((fav) => fav.id != peli.id)
    }
    else {
        memoria.favoritas = [...memoria.favoritas, peli]
    }
    guardar()
}
 
 
// ===== GÉNEROS =====
// TMDb solo manda los números de los géneros (genre_ids); aquí está el nombre de cada uno
const generos = {
    28: "Acción", 12: "Aventura", 16: "Animación", 35: "Comedia", 80: "Crimen",
    99: "Documental", 18: "Drama", 10751: "Familia", 14: "Fantasía", 36: "Historia",
    27: "Terror", 10402: "Música", 9648: "Misterio", 10749: "Romance",
    878: "Ciencia ficción", 10770: "Película de TV", 53: "Suspense", 10752: "Bélica", 37: "Western"
}
 
const nombresGeneros = (peli) => peli.genre_ids.map((id) => generos[id]).join(" · ")
 
 
// ===== TEMA CLARO / OSCURO =====
const btnTema = document.querySelector("#btn-tema")
 
btnTema.addEventListener("click", function () {
    if (memoria.tema == "dark") {
        memoria.tema = "light"
    }
    else {
        memoria.tema = "dark"
    }
    guardar()
    document.body.dataset.bsTheme = memoria.tema
})
 
 
// ===== INICIO =====
cargar()
document.body.dataset.bsTheme = memoria.tema
 