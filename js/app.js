const urlApi = "https://api.themoviedb.org/3/movie/popular?language=es-ES"
const urlImagenes = "https://image.tmdb.org/t/p/w500"

//Variables de estado: guardan qué filtro, búsqueda, género y orden están elegidos en cada momento
//Decisión: let y no const, porque estos valores cambian cada vez que el usuario pulsa un botón o escribe, y renderizar() los lee para saber qué pelis pintar
let pelis = []
let filtroActivo = "todas"
let textoBuscado = ""
let generoActivo = "todos"
let ordenActivo = "titulo"

//Montar la URL de cada página de la API
//Decisión: map, porque tengo un array de números de página y quiero otro array del mismo tamaño pero con la URL completa de cada una, no tengo que filtrar nada
function paginas(pagina) {
    return urlApi + "&page=" + pagina
}

const numPaginas = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

const paginasUrl = numPaginas.map((p) => paginas(p))

//Selección de elementos del HTML
//Decisión: querySelector una sola vez arriba, porque así guardo los elementos en constantes y no tengo que buscarlos en el DOM cada vez que renderizo; para los botones de filtro y las estrellas uso querySelectorAll porque son varios y luego los recorro con forEach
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

const canal = document.querySelector(".canal")
const btnCanalAnterior = document.querySelector(".btn-canal-anterior")
const btnCanalSiguiente = document.querySelector(".btn-canal-siguiente")

const popup = document.querySelector(".popup")
const infoPeli = document.querySelector(".info-peli")
const estrellas = document.querySelector(".estrellas")
const botonesEstrella = estrellas.querySelectorAll("button")
const btnCerrar = document.querySelector(".btn-cerrar")
const btnModalVista = document.querySelector(".btn-modal-vista")
const btnModalFavorita = document.querySelector(".btn-modal-favorita")

//Cargar las pelis de la API
//Decisión: forEach con async/await y try/catch, porque tengo que pedir las 10 URLs pero no necesito un array nuevo, solo hacer el fetch de cada una; some evita repetir IDs al añadir resultados y renderizo para que las pelis se vayan viendo según llegan; si la respuesta no es ok lanzo un error para que el catch enseñe el mensaje, y en el finally quito el "cargando" pase lo que pase
function cargarPelis() {
    paginasUrl.forEach(async (url) => {
        try {
            const respuesta = await fetch(url, {
                headers: { Authorization: `Bearer ${token}` }
            })

            if (!respuesta.ok) {
                throw new Error(`código ${respuesta.status}`)
            }

            const datos = await respuesta.json()
            datos.results.forEach((peli) => {
                if (!pelis.some((cargada) => cargada.id == peli.id)) {
                    pelis.push(peli)
                }
            })
            renderizar()
        }
        catch (error) {
            mensajeApi.innerHTML = `No se pudieron cargar las películas (${error.message}). Recarga la página.`
            mensajeApi.classList.remove("d-none")
        }
        finally {
            cargando.classList.add("d-none")
        }
    });
}

//Sacar las pelis que se tienen que ver según el filtro, la búsqueda y el género
//Decisión: filter, porque tengo que quedarme solo con las pelis que cumplen la condición sin tocar el array pelis; para la búsqueda uso includes sobre el título en minúsculas para que encuentre aunque escriba solo un trozo, y para el género uso some porque genre_ids es un array y me basta con que uno de sus géneros coincida
function visibles() {
    let lista = pelis

    if (filtroActivo == "vistas") {
        lista = lista.filter((p) => esVista(p.id))
    }
    else if (filtroActivo == "por_ver") {
        lista = lista.filter((p) => esVista(p.id) == false)
    }

    lista = lista.filter(({ title }) => title.toLowerCase().includes(textoBuscado))

    if (generoActivo !== "todos") {
        lista = lista.filter((p) => p.genre_ids.some((g) => g == generoActivo))
    }

   
    return ordenar(lista)
}

//Ordenar la lista por título, puntuación o fecha de estreno
//Decisión: sort sobre una copia con [...lista], porque sort cambia el array original y no quiero desordenar pelis; para los números resto b - a para que salga de mayor a menor, y para los textos y las fechas uso localeCompare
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

//Pintar las cintas, marcar el filtro activo y actualizar los contadores
//Decisión: forEach, porque solo tengo que recorrer los botones y las pelis visibles y hacer algo con cada uno (poner o quitar "active" y crear un li), no necesito que me devuelva nada; los contadores los saco con length fuera del forEach para que se hagan una sola vez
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
            <article>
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
                    <p class="generos-cinta mb-1">${nombresGeneros(peli)}</p>
                    <button class="btn-corazon btn btn-link text-danger p-0" data-accion="favorita">${corazon}</button>
                </div>
            </article>`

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

//Buscar pelis mientras se escribe en el buscador
//Decisión: evento input, porque salta con cada letra que escribo (change solo saltaría al salir del campo); con e.target.value cojo el texto y lo paso a minúsculas para compararlo con el título
buscador.addEventListener("input", function (e) {
    textoBuscado = e.target.value.toLowerCase()
    renderizar()
})

//Filtrar por género y cambiar el orden con los desplegables
//Decisión: evento change, porque en un select el valor solo cambia cuando eliges otra opción y no hace falta escuchar cada tecla; guardo e.target.value en la variable de estado y vuelvo a renderizar
selectGenero.addEventListener("change", function (e) {
    generoActivo = e.target.value
    renderizar()
})

selectOrden.addEventListener("change", function (e) {
    ordenActivo = e.target.value
    renderizar()
})

//Cambiar entre Todas, Vistas y Pendientes
//Decisión: delegación de eventos con un solo click en el contenedor .filtros y target.closest("button"), porque así no pongo un listener a cada botón; compruebo que no sea null por si hago clic en el hueco entre botones, y saco el filtro del data-filtro
filtros.addEventListener("click", function (e) {
    const boton = e.target.closest("button")

    if (boton !== null) {
        filtroActivo = boton.dataset.filtro
        renderizar()
    }
})

//Clic en una cinta: el corazón la marca como favorita y el resto abre la ficha
//Decisión: delegación en la lista con closest("[data-accion]") y find, porque las cintas se crean de nuevo en cada renderizar() y un listener en cada li se perdería; con data-accion sé si he pulsado el corazón o la cinta, y uso find y no filter porque solo quiero una peli y me la da como objeto
listaPelis.addEventListener("click", function (e) {
    const pulsado = e.target.closest("[data-accion]")

    if (pulsado !== null) {
        const id = pulsado.closest("li").dataset.id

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

//Abrir la tele con los datos de la peli y el número de canal
//Decisión: find para sacar la peli por su id y findIndex para saber en qué posición está dentro de las visibles, porque el canal tiene que ser su número en la lista (le sumo 1 porque las posiciones empiezan en 0); guardo el id en los data-id de los botones para saber luego qué peli es
function abrirFicha(id) {
    const peli = pelis.find((p) => p.id == id)
const numero = visibles().findIndex((p)=> p.id==id)+1
canal.innerHTML= `CH ${numero} PLAY`


    infoPeli.innerHTML = `
        <div class="row g-3">
            <div class="col-4">
                <img class="img-fluid rounded" src="${urlImagenes}${peli.poster_path}" alt="Portada de ${peli.title}">
            </div>
            <div class="col">
                <h2 class="modal-titulo">${peli.title}</h2>
                <span class="badge text-bg-warning">Estreno: ${peli.release_date}</span>
                <span class="badge text-bg-info"> ${Math.round(peli.vote_average)}/10</span>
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

//Pasar a la peli siguiente o anterior (CH ▲ / CH ▼)
//Decisión: findIndex, porque necesito la posición de la peli que estoy viendo dentro de las visibles para sumarle o restarle 1; si me paso del principio o del final vuelvo al otro extremo para que dé la vuelta, y si ya no queda ninguna visible no hago nada para que no se rompa
function cambiarCanal(salto){
const lista = visibles()

if (lista.length == 0) {
    return
}

const posicion = lista.findIndex((p)=> p.id == estrellas.dataset.id)

let nueva = posicion + salto

if(nueva<0){
    nueva = lista.length -1
}
else if (nueva >= lista.length){
    nueva = 0
}

abrirFicha(lista[nueva].id)


}


//Botones de cambiar de canal
//Decisión: click en cada botón, porque son solo dos botones fijos que no se vuelven a crear; los dos llaman a cambiarCanal con 1 o -1 para no repetir código
btnCanalSiguiente.addEventListener("click", function(){
cambiarCanal(1)



})


btnCanalAnterior.addEventListener("click", function(){
cambiarCanal(-1)

})




//Marcar en la ficha si la peli está vista, es favorita y cuántas estrellas tiene
//Decisión: if/else con classList add y remove, y forEach para las estrellas, porque tengo que recorrer los 5 botones y encender solo los que tienen una nota menor o igual a la guardada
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

//Cerrar la tele con el botón OFF
//Decisión: click y classList.remove("abierto"), porque solo tengo que quitar la clase que la enseña
btnCerrar.addEventListener("click", function () {
    popup.classList.remove("abierto")
})

//Cerrar la tele si hago clic fuera de ella
//Decisión: click en el fondo del popup con target.closest(".tele"), porque si el clic no viene de dentro de la tele (da null) es que he pulsado fuera y la cierro
popup.addEventListener("click", function (e) {
    if (e.target.closest(".tele") === null) {
        popup.classList.remove("abierto")
    }
})

//Cerrar con Escape y cambiar de canal con las flechas
//Decisión: keydown en document, porque quiero que funcione esté donde esté el foco; miro e.key para saber qué tecla es y las flechas solo funcionan si la tele está abierta (contains("abierto"))
document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
        if (popup.classList.contains("abierto")) {
            popup.classList.remove("abierto")
        }
        else if (document.activeElement === buscador && buscador.value !== "") {
            buscador.value = ""
            textoBuscado = ""
            renderizar()
        }
    }

    else if(e.key === "ArrowRight" && popup.classList.contains("abierto") ){
        cambiarCanal(1)
    }

    else if(e.key === "ArrowLeft" && popup.classList.contains("abierto")){
        cambiarCanal(-1)
    }
})

//Marcar o desmarcar la peli como vista desde la ficha
//Decisión: click y la función alternar (que usa some y filter), porque si ya está en vistas la quito y si no la añado; después guardo en localStorage y repinto la ficha y la lista para que se vea el cambio
btnModalVista.addEventListener("click", function () {
    const id = btnModalVista.dataset.id

    memoria.vistas = alternar(memoria.vistas, id)
    guardar()
    pintarFicha(id)
    renderizar()
})

//Marcar o desmarcar la peli como favorita desde la ficha
//Decisión: find, porque en favoritas guardo la peli entera (la necesito en la página de favoritas) y con find saco ese objeto por su id
btnModalFavorita.addEventListener("click", function () {
    const id = btnModalFavorita.dataset.id
    const peli = pelis.find((p) => p.id == id)

    alternarFavorita(peli)
    pintarFicha(id)
    renderizar()
})

//Puntuar la peli con las estrellas
//Decisión: delegación en el contenedor .estrellas con target.closest("button"), porque así un solo listener sirve para las 5 estrellas; la nota la saco del data-nota y la guardo en memoria.notas con el id de la peli
estrellas.addEventListener("click", function (e) {
    const estrella = e.target.closest("button")

    if (estrella !== null) {
        const id = estrellas.dataset.id
        memoria.notas[id] = estrella.dataset.nota
        guardar()
        pintarFicha(id)
    }
})

cargarPelis()
