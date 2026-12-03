// ===== API =====
const urlApi = "https://api.themoviedb.org/3/movie/popular?language=es-ES"
const urlImagenes = "https://image.tmdb.org/t/p/w500"


// ===== ESTADO =====
// Decisión: los datos viven en variables y no en el HTML, porque así
// renderizar() puede volver a pintar todo a partir de ellas
let pelis = []
let filtroActivo = "todas"
let textoBuscado = ""
let generoActivo = "todos"
let ordenActivo = "titulo"


// ===== ELEMENTOS =====
const listaPelis = document.querySelector(".lista-pelis")
const filtros = document.querySelector(".filtros")
const botonesFiltro = filtros.querySelectorAll("button")
const buscador = document.querySelector(".buscador")
const selectGenero = document.querySelector(".select-genero")
const selectOrden = document.querySelector(".select-orden")
const cargando = document.querySelector(".cargando")
const mensajeVacio = document.querySelector(".mensaje-vacio")
const mensajeApi = document.querySelector(".mensaje-api")
const cantidad = document.querySelector(".cantidad")
const contadorTotal = document.querySelector(".contador-total")
const contadorVistas = document.querySelector(".contador-vistas")
const contadorFavoritas = document.querySelector(".contador-favoritas")

const popup = document.querySelector(".popup")
const infoPeli = document.querySelector(".info-peli")
const estrellas = document.querySelector(".estrellas")
const botonesEstrella = estrellas.querySelectorAll("button")
const btnCerrar = document.querySelector(".btn-cerrar")
const btnModalVista = document.querySelector(".btn-modal-vista")
const btnModalFavorita = document.querySelector(".btn-modal-favorita")


// ===== LLAMADA A LA API =====
// Decisión: async/await con try/catch, porque se lee de arriba abajo
// (y no .then().then(), porque así el error se gestiona en un solo sitio)
async function cargarPelis() {
    try {
        const respuesta = await fetch(urlApi, {
            headers: { Authorization: `Bearer ${token}` }
        })

        // fetch no da error con un 401 o un 404, por eso lo compruebo yo
        if (!respuesta.ok) {
            throw new Error(`código ${respuesta.status}`)
        }

        const datos = await respuesta.json()
        pelis = datos.results
        renderizar()
    }
    catch (error) {
        // el error se enseña en pantalla, no solo en la consola
        mensajeApi.innerHTML = `No se pudieron cargar las películas (${error.message}). Recarga la página.`
        mensajeApi.classList.remove("d-none")
    }
    finally {
        cargando.classList.add("d-none")
    }
}


// ===== CATÁLOGO =====
// Decisión: filter, porque devuelve un array nuevo
// y así "pelis" (lo que llegó de la API) no se modifica nunca
function visibles() {
    let lista = pelis

    if (filtroActivo == "vistas") {
        lista = lista.filter((p) => esVista(p.id))
    }
    else if (filtroActivo == "por_ver") {
        lista = lista.filter((p) => esVista(p.id) == false)
    }

    // desestructuración: de cada peli solo saco "title"
    lista = lista.filter(({ title }) => title.toLowerCase().includes(textoBuscado))

    if (generoActivo !== "todos") {
        lista = lista.filter((p) => p.genre_ids.some((g) => g == generoActivo))
    }

    return ordenar(lista)
}

// Decisión: sort sobre una copia [...lista], porque sort es mutable
// (cambia el array) y no quiero cambiar el orden de "pelis"
function ordenar(lista) {
    const copia = [...lista]

    if (ordenActivo == "puntuacion") {
        copia.sort((a, b) => b.vote_average - a.vote_average)
    }
    else if (ordenActivo == "estreno") {
        copia.sort((a, b) => b.release_date.localeCompare(a.release_date))
    }
    else {
        copia.sort((a, b) => a.title.localeCompare(b.title))
    }

    return copia
}

function renderizar() {
    listaPelis.innerHTML = ""

    // Decisión: classList para marcar el filtro activo (y no style)
    botonesFiltro.forEach(boton => {
        if (boton.dataset.filtro == filtroActivo) {
            boton.classList.add("active")
        }
        else {
            boton.classList.remove("active")
        }
    });

    let visible = visibles()

    // Decisión: el HTML de cada cinta se crea con template literals a partir de los datos
    visible.forEach(peli => {
        const cinta = document.createElement("li")
        cinta.classList.add("col")
        cinta.dataset.id = peli.id

        let pegatina = ""
        if (esVista(peli.id)) {
            pegatina = `<span class="pegatina badge text-bg-info">Rebobinada ✓</span>`
        }

        let corazon = "♡"
        if (esFavorita(peli.id)) {
            corazon = "♥"
        }

        cinta.innerHTML = `
            <div class="lomo" data-accion="detalles">
                <span class="badge bg-dark position-absolute top-0 start-0 m-2 z-3">VHS</span>
                <span class="badge text-bg-warning position-absolute top-0 end-0 m-2 z-3">${Math.round(peli.vote_average)}/10</span>
                <span class="caja-vhs-frente">
                    <img class="w-100 h-100 object-fit-cover" src="${urlImagenes}${peli.poster_path}" alt="Portada de ${peli.title}">
                    <span class="filtro-acartonado position-absolute top-0 start-0 w-100 h-100"></span>
                </span>
                <span class="vhs-cassette"></span>
                ${pegatina}
            </div>
            <div class="text-center mt-2">
                <h2 class="titulo-cinta h6 mb-0">${peli.title}</h2>
                <p class="generos-cinta small mb-1">${nombresGeneros(peli)}</p>
                <button class="btn-corazon btn btn-sm btn-outline-danger" data-accion="favorita">${corazon}</button>
            </div>`

        listaPelis.appendChild(cinta)
    });

    if (visible.length == 0 && pelis.length > 0) {
        mensajeVacio.classList.remove("d-none")
    }
    else {
        mensajeVacio.classList.add("d-none")
    }

    cantidad.innerHTML = visible.length
    contadorTotal.innerHTML = pelis.length
    contadorVistas.innerHTML = memoria.vistas.length
    contadorFavoritas.innerHTML = memoria.favoritas.length
}


// ===== EVENTOS =====
// input: la lista cambia mientras escribo
buscador.addEventListener("input", function (e) {
    textoBuscado = e.target.value.toLowerCase()
    renderizar()
})

// change: cuando elijo otra opción del select
selectGenero.addEventListener("change", function (e) {
    generoActivo = e.target.value
    renderizar()
})

selectOrden.addEventListener("change", function (e) {
    ordenActivo = e.target.value
    renderizar()
})

filtros.addEventListener("click", function (e) {
    const boton = e.target.closest("button")

    if (boton !== null) {
        filtroActivo = boton.dataset.filtro
        renderizar()
    }
})

// Decisión: delegación de eventos (un solo listener en la lista), porque las cintas
// se crean de nuevo en cada renderizar() (y no un listener por cinta)
listaPelis.addEventListener("click", function (e) {
    const pulsado = e.target.closest("[data-accion]")

    if (pulsado !== null) {
        const id = pulsado.closest("li").dataset.id

        // el corazón tiene su propio data-accion, por eso pulsarlo NO abre la tele
        if (pulsado.dataset.accion == "favorita") {
            const peli = pelis.find((p) => p.id == id)
            alternarFavorita(peli)
            renderizar()
        }
        else {
            abrirFicha(id)
        }
    }
})


// ===== POPUP (tele) =====
function abrirFicha(id) {
    const peli = pelis.find((p) => p.id == id)

    infoPeli.innerHTML = `
        <div class="row g-3">
            <div class="col-4">
                <img class="img-fluid rounded" src="${urlImagenes}${peli.poster_path}" alt="Portada de ${peli.title}">
            </div>
            <div class="col">
                <h2 class="modal-titulo">${peli.title}</h2>
                <span class="badge text-bg-warning">Estreno: ${peli.release_date}</span>
                <span class="badge text-bg-info">⭐ ${Math.round(peli.vote_average)}/10</span>
                <p class="mt-2 mb-1">${nombresGeneros(peli)}</p>
                <p>${peli.overview}</p>
            </div>
        </div>`

    btnModalVista.dataset.id = id
    btnModalFavorita.dataset.id = id
    estrellas.dataset.id = id

    pintarFicha(id)
    popup.classList.add("abierto")
}

function pintarFicha(id) {
    if (esVista(id)) {
        btnModalVista.classList.add("active")
    }
    else {
        btnModalVista.classList.remove("active")
    }

    if (esFavorita(id)) {
        btnModalFavorita.classList.add("active")
    }
    else {
        btnModalFavorita.classList.remove("active")
    }

    botonesEstrella.forEach(estrella => {
        if (estrella.dataset.nota <= memoria.notas[id]) {
            estrella.classList.add("encendida")
        }
        else {
            estrella.classList.remove("encendida")
        }
    });
}

btnCerrar.addEventListener("click", function () {
    popup.classList.remove("abierto")
})

popup.addEventListener("click", function (e) {
    if (e.target.closest(".tele") === null) {
        popup.classList.remove("abierto")
    }
})

// keydown (teclado): Escape cierra la tele
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        popup.classList.remove("abierto")
    }
})

btnModalVista.addEventListener("click", function () {
    const id = btnModalVista.dataset.id

    memoria.vistas = alternar(memoria.vistas, id)
    guardar()
    pintarFicha(id)
    renderizar()
})

btnModalFavorita.addEventListener("click", function () {
    const id = btnModalFavorita.dataset.id
    const peli = pelis.find((p) => p.id == id)

    alternarFavorita(peli)
    pintarFicha(id)
    renderizar()
})

estrellas.addEventListener("click", function (e) {
    const estrella = e.target.closest("button")

    if (estrella !== null) {
        const id = estrellas.dataset.id
        memoria.notas[id] = estrella.dataset.nota
        guardar()
        pintarFicha(id)
    }
})


// ===== INICIO =====
cargarPelis()
