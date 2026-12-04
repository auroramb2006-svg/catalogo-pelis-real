const urlImagenes = "https://image.tmdb.org/t/p/w500"
 
//Selección de elementos de la página de favoritas
//Decisión: querySelector una sola vez arriba, porque así no busco los elementos cada vez que repinto
const listaFavs = document.querySelector(".lista-favs")
const sinFavs = document.querySelector(".sin-favs")
const totalFavs = document.querySelector(".total-favs")
const mediaFavs = document.querySelector(".media-favs")
 
//Pintar las favoritas, el total y la puntuación media
//Decisión: forEach para crear un li por cada favorita porque no necesito un array nuevo, length para el total y reduce para sumar las notas y dividir entre el total, porque reduce me deja un solo número; si no hay ninguna enseño el mensaje y pongo "-" para no dividir entre 0
function renderizarFavoritas() {
    listaFavs.innerHTML = ""
 
    memoria.favoritas.forEach(peli => {
        const ficha = document.createElement("li")
        ficha.classList.add("col")
        ficha.dataset.id = peli.id
 
        ficha.innerHTML = `
            <article class="ficha-fav card h-100 border-info">
                <div class="card-body row g-3">
                    <div class="col-3">
                        <img class="img-fluid rounded" src="${urlImagenes}${peli.poster_path}" alt="Portada de ${peli.title}">
                    </div>
                    <div class="col">
                        <h2 class="titulo-cinta h5">${peli.title}</h2>
                        <p class="generos-cinta mb-1">${nombresGeneros(peli)}</p>
                        <span class="badge text-bg-warning">⭐ ${Math.round(peli.vote_average)}/10</span>
                    </div>
                    <div class="col-auto">
                        <button class="btn-quitar btn btn-sm btn-outline-danger">✕</button>
                    </div>
                </div>
            </article>`
 
        listaFavs.appendChild(ficha)
    });
 
    const total = memoria.favoritas.length
    totalFavs.innerHTML = total
 
    if (total == 0) {
        sinFavs.classList.remove("d-none")
        mediaFavs.innerHTML = "-"
    }
    else {
        sinFavs.classList.add("d-none")
 
        const suma = memoria.favoritas.reduce((acumulado, peli) => acumulado + peli.vote_average, 0)
        mediaFavs.innerHTML = Math.round(suma / total)
    }
}
 
//Quitar una peli de favoritas con la ✕
//Decisión: delegación en la lista con target.closest(".btn-quitar"), porque los li se crean de nuevo cada vez; con filter me quedo con todas menos la del id pulsado, guardo y vuelvo a pintar
listaFavs.addEventListener("click", function (e) {
    const boton = e.target.closest(".btn-quitar")
 
    if (boton !== null) {
        const id = boton.closest("li").dataset.id
 
        memoria.favoritas = memoria.favoritas.filter((peli) => peli.id != id)
        guardar()
        renderizarFavoritas()
    }
})
 
renderizarFavoritas()
 
