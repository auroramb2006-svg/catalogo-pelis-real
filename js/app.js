// ===== API =====
const urlApi = "https://api.themoviedb.org/3/movie/popular?language=es-ES"
const urlImagenes = "https://image.tmdb.org/t/p/w500"

let pelis = []


// ===== MEMORIA (localStorage) =====
let memoria = { vistas: [], favoritas: [], notas: {} }
let filtroActivo = "todas"

function cargar() {
    const texto = localStorage.getItem("videoclub")
    if (texto !== null) {
        memoria = JSON.parse(texto)
    }
}

const guardar = function () {
    localStorage.setItem("videoclub", JSON.stringify(memoria))
}

const esVista = (id) => memoria.vistas.some((x) => x == id)
const esFavorita = (id) => memoria.favoritas.some((x) => x == id)

const alternar = (lista, id) => {
    if (lista.some((x) => x == id)) {
        return lista.filter((x) => x != id)
    }
    else {
        return [...lista, id]
    }
}

function paginas(pagina){
return urlApi + "&page=" + pagina
}

const numPaginas = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]



const paginasUrl = numPaginas.map((p)=> paginas(p))



const listaPelis = document.querySelector(".lista-pelis")
const filtros = document.querySelector(".filtros")
const botonesFiltro = filtros.querySelectorAll("button")
const mensajeVacio = document.querySelector(".mensaje-vacio")
const mensajeApi = document.querySelector(".mensaje-api")
const cantidad = document.querySelector(".cantidad")
const contadorTotal = document.querySelector(".contador-total")
const contadorVistas = document.querySelector(".contador-vistas")
const contadorFavoritas = document.querySelector(".contador-favoritas")

const popup = document.querySelector(".popup")
const infoPeli = document.querySelector(".info-peli")
const ranuraTitulo = document.querySelector(".ranura-titulo")
const estrellas = document.querySelector(".estrellas")
const botonesEstrella = estrellas.querySelectorAll("button")
const btnCerrar = document.querySelector(".btn-cerrar")
const btnModalVista = document.querySelector(".btn-modal-vista")
const btnModalFavorita = document.querySelector(".btn-modal-favorita")

//llamada a la api
function cargarPelis() {
paginasUrl.forEach(url => {
     fetch(url, {
        headers: { Authorization: `Bearer ${token}` }
    })
    .then((respuesta) => respuesta.json())
        .then((datos) => {
            if (datos.results !== undefined) {
                pelis = [...pelis, ...datos.results]
                
                renderizar()
            }
            else {
                mensajeApi.classList.remove("d-none")
            }
        })
   });
        
}

//funcion pendiente a mano para entender


//catálogo
function visibles() {
    if (filtroActivo == "vistas") {
        return pelis.filter((p) => esVista(p.id))
    }
    else if (filtroActivo == "por_ver") {
        return pelis.filter((p) => esVista(p.id) == false)
    }
    else if (filtroActivo == "favoritas") {
        return pelis.filter((p) => esFavorita(p.id))
    }
    else {
        return pelis
    }
}

function renderizar() {
    listaPelis.innerHTML = ""

    botonesFiltro.forEach(boton => {
        if (boton.dataset.filtro == filtroActivo) {
            boton.classList.add("active")
        }
        else {
            boton.classList.remove("active")
        }
    });

    let visible = visibles()

    visible.forEach(peli => {
        const cinta = document.createElement("li")
        cinta.classList.add("col", "d-flex", "align-items-stretch")
        cinta.dataset.id = peli.id

        let pegatina = ""
        if (esVista(peli.id)) {
            pegatina = `<span class="pegatina badge text-bg-info">Rebobinada ✓</span>`
        }

        let corazon = "♡"
        let activo = ""
        if (esFavorita(peli.id)) {
            corazon = "♥"
            activo = "active"
        }

        cinta.innerHTML = `
            <div class="d-flex flex-column align-items-stretch gap-0 w-100">
                <div class="lomo position-relative rounded-2" data-accion="detalles">
                    <span class="marca badge bg-dark position-absolute top-0 start-0 m-1 z-3">VHS</span>
                    <span class="badge text-bg-warning position-absolute top-0 end-0 m-1 z-3"> ${Math.round(peli.vote_average)}/10</span>
                    <span class="caja-vhs-frente">
                        <img class="portada-vhs w-100 h-100 object-fit-cover" src="${urlImagenes}${peli.poster_path}" alt="Portada de ${peli.title}">
                        <span class="filtro-acartonado position-absolute top-0 start-0 w-100 h-100 pe-none z-2"></span>
                    </span>
                    <span class="vhs-cassette"></span>
                    ${pegatina}
                </div>
                <button class="btn-corazon btn btn-outline-danger rounded-circle ${activo}" data-accion="favorita">${corazon}</button>
            </div>`

        listaPelis.appendChild(cinta)
    });

    if (visible.length == 0) {
        mensajeVacio.classList.remove("d-none")
    }
    else {
        mensajeVacio.classList.add("d-none")
    }

    cantidad.innerHTML = visible.length
    contadorTotal.innerHTML = pelis.length
    contadorVistas.innerHTML = pelis.filter((peli) => esVista(peli.id)).length
    contadorFavoritas.innerHTML = pelis.filter((peli) => esFavorita(peli.id)).length
}


// ===== EVENTOS =====
filtros.addEventListener("click", function (e) {
    const boton = e.target.closest("button")

    if (boton !== null) {
        filtroActivo = boton.dataset.filtro
        renderizar()
    }
})

listaPelis.addEventListener("click", function (e) {
    const pulsado = e.target.closest("[data-accion]")

    if (pulsado !== null) {
        const id = pulsado.closest("li").dataset.id

        if (pulsado.dataset.accion == "favorita") {
            memoria.favoritas = alternar(memoria.favoritas, id)
            guardar()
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
            <div class="col-5 col-sm-4">
                <img class="modal-portada img-fluid rounded shadow" src="${urlImagenes}${peli.poster_path}" alt="Portada de ${peli.title}">
            </div>
            <div class="col">
                <h2 class="modal-titulo">${peli.title}</h2>
                <span class="badge text-bg-warning mb-2">Estreno: ${peli.release_date}</span>
                <span class="badge text-bg-info mb-2">⭐ ${Math.round(peli.vote_average)}/10</span>
                <p>${peli.overview}</p>
            </div>
        </div>`

    ranuraTitulo.innerHTML = peli.title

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

    memoria.favoritas = alternar(memoria.favoritas, id)
    guardar()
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
cargar()
cargarPelis()
paginas(4)
