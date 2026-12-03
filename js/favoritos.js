// ===== PANTALLA DE FAVORITAS =====
// (memoria, guardar() y nombresGeneros() están en comun.js)
const urlImagenes = "https://image.tmdb.org/t/p/w500"
 
const listaFavs = document.querySelector(".lista-favs")
const sinFavs = document.querySelector(".sin-favs")
const totalFavs = document.querySelector(".total-favs")
const mediaFavs = document.querySelector(".media-favs")
 
 
// ===== PINTAR =====
function renderizarFavoritas() {
    listaFavs.innerHTML = ""
 
    memoria.favoritas.forEach(peli => {
        const ficha = document.createElement("li")
        ficha.classList.add("col")
        ficha.dataset.id = peli.id
 
        ficha.innerHTML = `
            <div class="ficha-fav card h-100 border-info">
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
            </div>`
 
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
 
        // Decisión: reduce, porque convierte el array en un solo número (la suma)
        // (y no un for con una variable suma)
        const suma = memoria.favoritas.reduce((acumulado, peli) => acumulado + peli.vote_average, 0)
        mediaFavs.innerHTML = Math.round(suma / total)
    }
}
 
 
// ===== EVENTOS =====
// delegación: un solo listener para todos los botones ✕
listaFavs.addEventListener("click", function (e) {
    const boton = e.target.closest(".btn-quitar")
 
    if (boton !== null) {
        const id = boton.closest("li").dataset.id
 
        memoria.favoritas = memoria.favoritas.filter((peli) => peli.id != id)
        guardar()
        renderizarFavoritas()
    }
})
 
 
// ===== INICIO =====
renderizarFavoritas()
 